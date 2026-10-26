const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, default: 'active', enum: ['active', 'completed', 'archived'] },
  mode: { type: String, default: 'Collaboration', enum: ['Collaboration', 'Interview'] },
  rubrics: [{
    criteria: { type: String, required: true },
    weight: { type: Number, required: true, default: 1 }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Session', SessionSchema);
