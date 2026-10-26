const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, index: true },
  telemetry: [{ type: mongoose.Schema.Types.Mixed }], // Array of behavioral events like paste bursts, typing cadence
  evaluation: {
    score: { type: Number },
    feedback: { type: String },
    metrics: { type: mongoose.Schema.Types.Mixed }
  },
  behaviorSignals: { type: mongoose.Schema.Types.Mixed }, // Optional Phase 5 behavioral signals
  graderConsensus: { type: mongoose.Schema.Types.Mixed }, // Optional Phase 6 consensus grading results
  data: { type: mongoose.Schema.Types.Mixed },
  summary: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Report', ReportSchema);
