const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, index: true },
  telemetry: [{ type: mongoose.Schema.Types.Mixed }], // Array of behavioral events like paste bursts, typing cadence
  evaluation: {
    score: { type: Number },
    feedback: { type: String },
    metrics: { type: mongoose.Schema.Types.Mixed },
    rubricBreakdown: [{
      criteria: { type: String },
      weight: { type: Number },
      score: { type: Number },
      weightedScore: { type: Number },
      feedback: { type: String }
    }]
  },
  plagiarism: {
    overallSimilarity: { type: Number, default: 0 },
    riskLevel: { type: String, enum: ['low', 'moderate', 'high'], default: 'low' },
    sourcesChecked: { type: Number, default: 0 },
    flaggedSections: [{
      source: { type: String },
      sourceType: { type: String }, // 'question_bank' | 'cross_session' | 'standard_reference'
      similarity: { type: Number },
      candidateLines: { type: String },
      matchedSnippet: { type: String },
      explanation: { type: String }
    }]
  },
  behaviorSignals: { type: mongoose.Schema.Types.Mixed }, // Phase 5 behavioral signals
  graderConsensus: { type: mongoose.Schema.Types.Mixed }, // Phase 6 consensus grading results
  notes: {
    approach: { type: String },
    communication: { type: String }
  },
  keyTimelineMoments: [{
    time: { type: String },
    title: { type: String },
    description: { type: String },
    type: { type: String }
  }],
  data: { type: mongoose.Schema.Types.Mixed },
  summary: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Report', ReportSchema);
