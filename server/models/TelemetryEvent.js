const mongoose = require('mongoose');

const EventItemSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['key', 'content_change', 'paste', 'visibility']
  },
  action: {
    type: String,
    enum: ['down', 'up']
  },
  category: {
    type: String,
    enum: ['letter', 'digit', 'backspace', 'enter', 'whitespace', 'other']
  },
  timestamp: {
    type: Number,
    required: true
  },
  insertLength: {
    type: Number
  },
  deleteLength: {
    type: Number
  },
  line: {
    type: Number
  },
  isLineBoundary: {
    type: Boolean
  },
  length: {
    type: Number
  },
  state: {
    type: String,
    enum: ['hidden', 'visible']
  }
}, { _id: false });

const TelemetrySessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  userId: {
    type: String
  },
  events: [EventItemSchema],
  eventCount: {
    type: Number,
    default: 0
  },
  analyzerVersion: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true,
  collection: 'telemetry_events'
});

module.exports = mongoose.model('TelemetryEvent', TelemetrySessionSchema);
