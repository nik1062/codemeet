const mongoose = require('mongoose');

const OrganizationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email: { type: String }, // For pending invites
    role: { type: String, enum: ['admin', 'interviewer', 'viewer'], default: 'interviewer' },
    status: { type: String, enum: ['pending', 'active'], default: 'pending' }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Organization', OrganizationSchema);
