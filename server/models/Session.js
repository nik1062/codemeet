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
  scheduledAt: { type: Date },
  recordingUrl: { type: String },
  playbackSnapshots: [{
    timeSec: { type: Number, required: true },
    label: { type: String, default: 'Snapshot' },
    event: { type: String, default: 'Code Edit' },
    code: { type: String, default: '' }
  }],
  playbackNotes: [{
    timeSec: { type: Number, required: true },
    text: { type: String, required: true },
    author: { type: String, default: 'Interviewer' },
    createdAt: { type: Date, default: Date.now }
  }],
  gcalLink: { type: String },
  gcalEventId: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Session', SessionSchema);
