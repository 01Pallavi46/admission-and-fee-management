const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  personalDetails: {
    cetNumber: { type: String, required: true, unique: true },
    cetRank: { type: Number, required: true },
    studentName: { type: String, required: true },
    dob: { type: Date, required: true },
    gender: { type: String, required: true },
    bloodGroup: { type: String, required: true },
    religion: { type: String, required: true },
    category: { type: String, required: true },
    subCaste: { type: String },
    aadhaarNumber: { type: String, required: true, unique: true },
    physicallyChallenged: { type: String, default: 'No' },
  },
  familyDetails: {
    fatherName: { type: String, required: true },
    motherName: { type: String, required: true },
    parentContact: { type: String, required: true },
    fatherOccupation: { type: String, required: true },
    motherOccupation: { type: String, required: true },
    annualIncome: { type: Number, required: true },
  },
  academicDetails: {
    qualifyingExam: { type: String, required: true },
    board: { type: String, required: true },
    state: { type: String, required: true },
    region: { type: String, required: true },
    allottedCategory: { type: String, required: true },
    branch: { type: String, required: true },
    year: { type: Number, default: 1 },
    feeCollected: { type: Number, required: true },
    diplomaMarks: { type: Number },
    lateralEntry: { type: String, default: 'No' },
    distance: { type: Number },
  },
  contactDetails: {
    studentContact: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    permanentAddress: { type: String, required: true },
    correspondenceAddress: { type: String, required: true },
    sameAsPermanent: { type: Boolean, default: false },
    defenceQuota: { type: String, default: 'No' },
    sportsQuota: { type: String, default: 'No' },
    snqQuota: { type: String, default: 'No' },
  },
  securityDetails: {
    password: { type: String, required: true },
    securityQuestion: { type: String, required: true },
    securityAnswer: { type: String, required: true },
    faceImageBase64: { type: String }
  },
  admissionStatus: {
    previousYear: { type: String, default: 'Inactive' },
    currentYear: { type: String, default: 'Active' }
  },
  feeStatus: {
    previousYear: { type: String, default: 'Completed' },
    currentYear: { type: String, default: 'Pending' }
  },
  role: { type: String, default: 'student' },
  createdAt: { type: Date, default: Date.now },
});

// Pre-save hook to automatically hash password before saving to DB
studentSchema.pre('save', async function() {
  if (!this.isModified('securityDetails.password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.securityDetails.password = await bcrypt.hash(this.securityDetails.password, salt);
});

// Method to verify password
studentSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.securityDetails.password);
};

module.exports = mongoose.model('Student', studentSchema);
