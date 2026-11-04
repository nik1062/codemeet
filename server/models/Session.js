const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', index: true },
  candidateEmail: { type: String },
  status: { type: String, default: 'active', enum: ['active', 'completed', 'archived'] },
  isDeleted: { type: Boolean, default: false, index: true },
  deletedAt: { type: Date },
  mode: { type: String, default: 'Collaboration', enum: ['Collaboration', 'Interview'] },
  rubrics: [{
    criteria: { type: String, required: true },
    weight: { type: Number, required: true, default: 1 }
  }],
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  language: { type: String, default: 'python' },
  gcalLink: { type: String },
  gcalEventId: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Session', SessionSchema);
