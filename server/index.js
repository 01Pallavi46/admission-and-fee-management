const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { users, students } = require('./db');
const PDFDocument = require('pdfkit');

const mongoose = require('mongoose');
const Student = require('./models/Student');
const User = require('./models/User');
const Request = require('./models/Request');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'super-secret-gecm-key-2026';

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_admissions')
  .then(() => console.log('✅ Connected to MongoDB successfully'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Built-in mock OTP storage
const otpStore = new Map();

// --- AUTH ROUTES ---

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password, role, branch } = req.body;
  
  if (role === 'student') {
    try {
      // For students, username is the CET number
      const student = await Student.findOne({ 'personalDetails.cetNumber': email });
      if (student) {
        const isMatch = await student.comparePassword(password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
        
        const token = jwt.sign({ id: student._id, role: 'student' }, JWT_SECRET, { expiresIn: '1d' });
        return res.json({
          token,
          user: { id: student._id, username: student.personalDetails.studentName, role: 'student', email: student.contactDetails.email }
        });
      }
    } catch (error) {
      console.log('MongoDB login query failed, falling back to mock users.');
    }
    
    // Fallback: Check mock 'users' array for a student credential
    const fallbackUser = users.find(u => (u.username === email || u.email === email) && u.role === 'student');
    if (fallbackUser) {
      const isMatch = bcrypt.compareSync(password, fallbackUser.passwordHash);
      if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
      const token = jwt.sign({ id: fallbackUser.id, role: 'student' }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({
        token,
        user: { id: fallbackUser.id, username: fallbackUser.username, role: 'student', email: fallbackUser.email }
      });
    }

    return res.status(401).json({ error: 'Student profile not found' });
  }

  // Handle Staff, HOD, Principal via MongoDB User model
  try {
    const user = await User.findOne({ email, role });
    if (!user) throw new Error('User not found in MongoDB');

    if (role === 'HOD' && user.branch !== branch) {
      return res.status(401).json({ error: 'Invalid branch for this HOD' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role, branch: user.branch }, JWT_SECRET, { expiresIn: '1d' });
    
    res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role, email: user.email, branch: user.branch }
    });
  } catch (error) {
    // console.log(`No ${role} found in MongoDB with that email. Checking fallback mock data...`);
    const fallbackUser = users.find(u => (u.username === email || u.email === email) && u.role.toLowerCase() === role.toLowerCase());
    
    if (fallbackUser) {
      if (role === 'HOD' && fallbackUser.branch !== branch) {
        return res.status(401).json({ error: 'Invalid branch for this HOD' });
      }

      const isMatch = bcrypt.compareSync(password, fallbackUser.passwordHash);
      if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
      
      const token = jwt.sign({ id: fallbackUser.id, role: fallbackUser.role, branch: fallbackUser.branch || 'None' }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({
        token,
        user: { id: fallbackUser.id, name: fallbackUser.username, role: fallbackUser.role, email: fallbackUser.email, branch: fallbackUser.branch || 'None' }
      });
    }

    return res.status(401).json({ error: 'Invalid credentials or role' });
  }
});

// Request OTP
app.post('/api/auth/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore.set(email, otp);
  
  let transporter;
  // If user provided real gmail credentials in .env
  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  } else {
    // Fallback to Test Ethereal Account if no gmail provided
    console.log("No Gmail credentials set in server/.env, using mock Ethereal email...");
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }

  try {
    const info = await transporter.sendMail({
      from: '"GECM Admin" <admin@gecm.edu>',
      to: email,
      subject: "Your GECM Verification OTP",
      text: `Your OTP is: ${otp}`,
      html: `<b>Your OTP for GECM Registration is: <span style="color:#8b5cf6;font-size:24px;">${otp}</span></b>`,
    });

    console.log(`[REAL EMAIL] Sent OTP ${otp} to ${email}`);
    let msg = 'OTP sent successfully!';
    if (!process.env.GMAIL_USER) {
      console.log("Preview Real Email here: %s", nodemailer.getTestMessageUrl(info));
      msg = `Test OTP is: ${otp} (Real email omitted)`;
    }
    
    res.json({ message: msg });
  } catch (error) {
    console.error("Error sending email:", error);
    
    // Check for specific Google Authentication Error
    if (error.responseCode === 535) {
      return res.status(500).json({ error: 'Gmail Authentication Failed. Please ensure you are using an App Password, not your standard Gmail password.' });
    }
    
    res.status(500).json({ error: 'Failed to send OTP email due to server or network issue.' });
  }
});

// Register New Member
app.post('/api/auth/register', (req, res) => {
  const { username, email, role, password, otp } = req.body;
  
  if (!username || !email || !role || !password || !otp) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // Verify OTP
  const storedOtp = otpStore.get(email);
  if (!storedOtp || storedOtp !== otp) {
    return res.status(400).json({ error: 'Invalid or expired OTP' });
  }

  // Check existing
  if (users.find(u => u.username === username || u.email === email)) {
    return res.status(400).json({ error: 'Username or email already exists' });
  }

  const salt = bcrypt.genSaltSync(10);
  const newUser = {
    id: `u_${Date.now()}`,
    username,
    email,
    role,
    passwordHash: bcrypt.hashSync(password, salt),
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  otpStore.delete(email); // clean up

  res.status(201).json({ message: 'User registered successfully', user: { id: newUser.id, username } });
});

// Add New User (Mongoose DB)
app.post('/api/users/add', async (req, res) => {
  try {
    const { name, email, role, branch, password, otp } = req.body;
    
    if (!name || !email || !role || !password) {
      return res.status(400).json({ error: 'Name, email, role, and password are required' });
    }

    if (role === 'HOD' && !branch) {
      return res.status(400).json({ error: 'Branch is required for HOD role' });
    }

    // Verify OTP if provided (Optional but recommended)
    if (otp) {
      const storedOtp = otpStore.get(email);
      if (!storedOtp || storedOtp !== otp) {
        return res.status(400).json({ error: 'Invalid or expired OTP' });
      }
    }

    // Check existing
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const newUser = new User({
      name,
      email,
      role,
      branch: role === 'HOD' ? branch : 'None',
      password
    });

    await newUser.save();
    
    if (otp) otpStore.delete(email); // clean up

    res.status(201).json({ message: 'User registered successfully', user: { id: newUser._id, name, role } });
  } catch (error) {
    console.error('Add User Error:', error);
    res.status(500).json({ error: 'Error saving user: ' + error.message });
  }
});


// --- USER MANAGEMENT ROUTES --- //

app.get('/api/users', (req, res) => {
  const safeUsers = users.map(u => ({ id: u.id, username: u.username, email: u.email, role: u.role, createdAt: u.createdAt }));
  res.json(safeUsers);
});

app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const idx = users.findIndex(u => u.id === id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  if (users[idx].role === 'principal') return res.status(403).json({ error: 'Cannot delete principal account' });
  
  users.splice(idx, 1);
  res.json({ message: 'User deleted successfully' });
});


// --- MONGODB STUDENT ROUTES --- //

// Helper to verify token (Moved up so it can be used for /api/students and /api/stats)
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(403).json({ error: 'No token provided' });
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized token' });
  }
};

// Register a New Student (From Admission Portal)
app.post('/api/students/register', async (req, res) => {
  try {
    const { personalDetails, familyDetails, academicDetails, contactDetails, securityDetails } = req.body;
    
    // Check for existing CET/Aadhar
    const existing = await Student.findOne({ 
      $or: [
        { 'personalDetails.cetNumber': personalDetails.cetNumber },
        { 'personalDetails.aadhaarNumber': personalDetails.aadhaarNumber }
      ]
    });

    if (existing) {
      return res.status(400).json({ error: 'A student with this CET Number or Aadhaar already exists.' });
    }

    // Verify OTP matching
    const storedOtp = otpStore.get(securityDetails.emailForOtp);
    if (!storedOtp || storedOtp !== securityDetails.emailOtp) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    const newStudent = new Student({
      personalDetails,
      familyDetails,
      academicDetails,
      contactDetails,
      securityDetails
    });

    await newStudent.save();
    otpStore.delete(securityDetails.emailForOtp); // clear otp

    res.status(201).json({ message: 'Admission details submitted successfully!' });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: 'Error saving application: ' + error.message });
  }
});

// Fetch all students (Admin/HOD views)
app.get('/api/students', verifyToken, async (req, res) => {
  try {
    const { search, filterMode, year, branch, gender, category, feeStatus, income, snqQuota } = req.query;
    let query = {};
    
    // Branch isolation for HOD
    if (req.user.role === 'HOD') {
      query['academicDetails.branch'] = req.user.branch;
    }
    
    if (search) {
      query.$or = [
        { 'personalDetails.studentName': { $regex: search, $options: 'i' } },
        { 'personalDetails.cetNumber': { $regex: search, $options: 'i' } }
      ];
    }
    
    // Branch from query overrides filterMode if present, but HOD forced branch overrides everything
    const targetBranch = (req.user.role === 'HOD') ? req.user.branch : (branch && branch !== 'All' ? branch : (filterMode && filterMode !== 'All' ? filterMode : null));
    if (targetBranch) {
      query['academicDetails.branch'] = targetBranch;
    }
    
    // Dynamic Filtering
    if (year && year !== 'All') query['academicDetails.year'] = Number(year);
    if (gender && gender !== 'All') query['personalDetails.gender'] = gender;
    if (category && category !== 'All') query['personalDetails.category'] = category;
    if (feeStatus && feeStatus !== 'All') query['feeStatus.currentYear'] = feeStatus === 'Paid' ? 'Completed' : 'Pending';
    if (snqQuota && snqQuota !== 'All') query['contactDetails.snqQuota'] = snqQuota;
    
    if (income && income !== 'All') {
      if (income === '< 1L') query['familyDetails.annualIncome'] = { $lt: 100000 };
      else if (income === '1L-5L') query['familyDetails.annualIncome'] = { $gte: 100000, $lte: 500000 };
      else if (income === '> 5L') query['familyDetails.annualIncome'] = { $gt: 500000 };
    }

    const studentsFound = await Student.find(query).select('-securityDetails.password');
    res.json(studentsFound);
  } catch (error) {
    // Fallback if Mongo is down
    let results = students;
    if (req.query.search) {
      results = results.filter(s => s.name.toLowerCase().includes(req.query.search.toLowerCase()) || s.id.toLowerCase().includes(req.query.search.toLowerCase()));
    }
    if (req.query.filterMode && req.query.filterMode !== 'All') {
      results = results.filter(s => s.course === req.query.filterMode);
    }
    res.json(results);
  }
});

// Fetch Single Student
app.get('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('-securityDetails.password');
    if (!student) throw new Error('Not Found in Mongo');
    res.json(student);
  } catch (error) {
    const fallbackStudent = students.find(s => s.id === req.params.id);
    if (fallbackStudent) return res.json(fallbackStudent);
    
    res.status(500).json({ error: 'Error fetching student' });
  }
});

// Update Student
app.put('/api/students/:id', async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) throw new Error('Not found in mongo');
    res.json({ message: 'Student updated successfully', updated });
  } catch (error) {
    const idx = students.findIndex(s => s.id === req.params.id);
    if (idx !== -1) {
      students[idx] = { ...students[idx], ...req.body };
      return res.json({ message: 'Student updated successfully (Mock DB)', updated: students[idx] });
    }
    res.status(500).json({ error: 'Error updating student' });
  }
});

// Delete Student
app.delete('/api/students/:id', async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student removed from system' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting student' });
  }
});

// Get Student Stats
app.get('/api/stats', verifyToken, async (req, res) => {
  try {
    let matchStage = {};
    if (req.user.role === 'HOD') {
      matchStage['academicDetails.branch'] = req.user.branch;
    }

    const stats = await Student.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$academicDetails.year",
          count: { $sum: 1 }
        }
      }
    ]);

    let total = 0;
    let year1 = 0;
    let year2 = 0;
    let year3 = 0;
    let year4 = 0;

    stats.forEach(stat => {
      total += stat.count;
      if (stat._id === 1) year1 = stat.count;
      else if (stat._id === 2) year2 = stat.count;
      else if (stat._id === 3) year3 = stat.count;
      else if (stat._id === 4) year4 = stat.count;
    });

    res.json({ total, year1, year2, year3, year4 });
  } catch (error) {
    console.error('Stats Error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// --- NEW STUDENT APIs for Dashboard ---

// HOD API for fetching branch-wise students
app.get('/api/hod/students', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'HOD') {
      return res.status(403).json({ error: 'Access denied: HOD role required' });
    }
    
    // Only fetch students from the HOD's branch
    const query = { 'academicDetails.branch': req.user.branch };
    
    const studentsFound = await Student.find(query).select('-securityDetails.password');
    res.json(studentsFound);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch branch students' });
  }
});

// HOD API for dashboard stats
app.get('/api/hod/stats', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'HOD') {
      return res.status(403).json({ error: 'Access denied: HOD role required' });
    }
    
    const branch = req.user.branch;
    const totalStudents = await Student.countDocuments({ 'academicDetails.branch': branch });
    const pendingRequests = await Request.countDocuments({ branch: branch, status: 'Pending' });
    
    res.json({ totalStudents, pendingRequests });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch HOD stats' });
  }
});

// HOD API for pending requests
app.get('/api/requests', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'HOD') {
      return res.status(403).json({ error: 'Access denied: HOD role required' });
    }
    
    // Auto-seed some mock data for demonstration if none exist
    const count = await Request.countDocuments();
    if (count === 0) {
       await Request.insertMany([
         { studentName: 'Alice Johnson', studentId: '1MS21CS001', branch: req.user.branch, type: 'Leave', reason: 'Medical emergency for 2 days', status: 'Pending' },
         { studentName: 'Bob Smith', studentId: '1MS21CS002', branch: req.user.branch, type: 'Fee Extension', reason: 'Waiting for scholarship approval', status: 'Pending' },
         { studentName: 'Charlie Davis', studentId: '1MS21CS003', branch: req.user.branch, type: 'Document Approval', reason: 'Need signature on internship NOC', status: 'Approved' }
       ]);
    }

    const branch = req.user.branch;
    const requests = await Request.find({ branch }).sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

app.put('/api/requests/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'HOD') {
      return res.status(403).json({ error: 'Access denied: HOD role required' });
    }
    
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updated = await Request.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Request not found' });
    
    res.json({ message: `Request successfully ${status}`, request: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update request' });
  }
});


app.get('/api/student/dashboard', verifyToken, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json({
      name: student.personalDetails.studentName,
      cetNumber: student.personalDetails.cetNumber,
      branch: student.academicDetails.branch,
      admissionStatus: student.admissionStatus?.currentYear || 'Active',
      feeStatus: student.feeStatus?.currentYear || 'Pending'
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/student/details', verifyToken, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select('-securityDetails.password');
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/student/status', verifyToken, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);
    res.json(student.admissionStatus);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/student/fee', verifyToken, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);
    res.json(student.feeStatus);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/student/pdf', verifyToken, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Admission_Details_${student.personalDetails.cetNumber}.pdf`);
    doc.pipe(res);
    
    doc.fontSize(24).fillColor('#10b981').text('GECM Admission Details', { align: 'center' });
    doc.moveDown(2);
    
    const addSection = (title, items) => {
      doc.fontSize(16).fillColor('#333').text(title, { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12).fillColor('#555');
      Object.entries(items).forEach(([key, val]) => {
        if(val) doc.text(`${key}: ${val}`);
      });
      doc.moveDown(1.5);
    };
    
    addSection('Personal Details', {
      'Full Name': student.personalDetails.studentName,
      'CET Number': student.personalDetails.cetNumber,
      'Date of Birth': new Date(student.personalDetails.dob).toLocaleDateString(),
      'Gender': student.personalDetails.gender,
    });
    
    addSection('Academic Details', {
      'Admitted Branch': student.academicDetails.branch,
      'Fee Paid': `Rs. ${student.academicDetails.feeCollected}`,
      'Qualifying Exam': student.academicDetails.qualifyingExam,
    });
    
    addSection('Contact Details', {
      'Email': student.contactDetails.email,
      'Phone': student.contactDetails.studentContact,
    });
    
    doc.end();
  } catch (error) {
    res.status(500).json({ error: 'PDF Generation failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Node MVP API Server running efficiently on http://localhost:${PORT}`);
});
