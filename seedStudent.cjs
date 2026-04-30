const mongoose = require('mongoose');
const Student = require('./server/models/Student.js');

mongoose.connect('mongodb://127.0.0.1:27017/student_admissions')
  .then(async () => {
    console.log('Connected to MongoDB');

    const mockStudent = new Student({
      personalDetails: {
        cetNumber: 'CET' + Math.floor(Math.random() * 100000),
        cetRank: 1250,
        studentName: 'John Doe',
        dob: new Date('2005-08-15'),
        gender: 'Male',
        bloodGroup: 'O+',
        religion: 'Hindu',
        category: 'General',
        aadhaarNumber: '1234' + Math.floor(Math.random() * 100000000),
        physicallyChallenged: 'No',
      },
      familyDetails: {
        fatherName: 'Robert Doe',
        motherName: 'Jane Doe',
        parentContact: '9876543210',
        fatherOccupation: 'Engineer',
        motherOccupation: 'Teacher',
        annualIncome: 500000,
      },
      academicDetails: {
        qualifyingExam: 'PUC',
        board: 'State Board',
        state: 'Karnataka',
        region: 'Urban',
        allottedCategory: 'General',
        branch: 'Computer Science',
        feeCollected: 85000,
        lateralEntry: 'No',
      },
      contactDetails: {
        studentContact: '9123456780',
        email: 'john.doe@example.com',
        permanentAddress: '123 Main St, Bangalore, Karnataka',
        correspondenceAddress: '123 Main St, Bangalore, Karnataka',
        sameAsPermanent: true,
      },
      securityDetails: {
        password: 'Password@123',
        securityQuestion: 'What is your pet name?',
        securityAnswer: 'Buddy',
      },
      role: 'student'
    });

    await mockStudent.save();
    console.log('Successfully created one mock student admission record: ' + mockStudent.personalDetails.studentName + ' with CET: ' + mockStudent.personalDetails.cetNumber);
    mongoose.connection.close();
  })
  .catch((err) => {
    console.error('Error:', err);
    mongoose.connection.close();
  });
