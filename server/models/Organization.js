const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  inviteCode: { 
    type: String, 
    default: () => Math.random().toString(36).substring(2, 10).toUpperCase(),
    unique: true 
  },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: { type: String, required: true },
    role: { type: String, enum: ['admin', 'interviewer', 'candidate', 'viewer'], default: 'interviewer' },
    status: { type: String, enum: ['pending', 'active'], default: 'pending' },
    joinedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Organization', OrganizationSchema);
