const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  studentId: { type: String, required: true },
  branch: { type: String, required: true },
  type: { 
    type: String, 
    required: true,
    enum: ['Leave', 'Fee Extension', 'Document Approval', 'Other']
  },
  reason: { type: String, required: true },
  status: { 
    type: String, 
    default: 'Pending',
    enum: ['Pending', 'Approved', 'Rejected']
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Request', requestSchema);
