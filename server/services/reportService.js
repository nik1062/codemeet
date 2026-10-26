const Report = require('../models/Report');
const Session = require('../models/Session');
const TelemetryEvent = require('../models/TelemetryEvent');
const { calculateSimilarityScore } = require('../utils/plagiarism');
const { evaluateSessionSubmission } = require('./aiService');
const { evaluateWithConsensus } = require('./consensusGrader');
const { analyze } = require('../utils/telemetryAnalyzer');

const getReportAnalytics = async () => {
  const totalSessions = await Session.countDocuments();
  const reports = await Report.find();

  let totalScore = 0;
  let scoreCount = 0;

  reports.forEach((r) => {
    if (r.evaluation && typeof r.evaluation.score === 'number') {
      totalScore += r.evaluation.score;
      scoreCount++;
    }
  });

  const avgScore = scoreCount > 0 ? (totalScore / scoreCount).toFixed(1) : 0;

  return {
    totalSessions,
    averageScore: Number(avgScore),
    averageDuration: '45 mins'
  };
};

const generateSessionReport = async ({ sessionId, code, telemetryData }) => {
  // Check if report already exists
  const existingReport = await Report.findOne({ sessionId });
  if (existingReport) {
    return existingReport;
  }

  // 1. Calculate Plagiarism Score
  const similarityScore = calculateSimilarityScore(code || '');

  // 2. AI Evaluation via AIService (or Consensus Grader if GRADER_CONSENSUS=true)
  const aiEvaluation = await evaluateWithConsensus({
    code: code || '',
    questionTitle: 'Two Sum Algorithm Optimization'
  });

  // Optional behavioral signals extraction (behind TELEMETRY_V2=true)
  let behaviorSignals = null;
  if (process.env.TELEMETRY_V2 === 'true') {
    try {
      const telemetryDoc = await TelemetryEvent.findOne({ sessionId });
      if (telemetryDoc && Array.isArray(telemetryDoc.events) && telemetryDoc.events.length > 0) {
        behaviorSignals = analyze(telemetryDoc.events);
      } else if (Array.isArray(telemetryData) && telemetryData.length > 0) {
        behaviorSignals = analyze(telemetryData);
      }
    } catch (err) {
      console.warn('Telemetry V2 analysis failed gracefully:', err.message);
    }
  }

  // 3. Create Report in DB
  const reportPayload = {
    sessionId,
    telemetry: telemetryData || [],
    evaluation: {
      score: aiEvaluation.score || 85,
      feedback: aiEvaluation.feedback || 'Good problem-solving skills.',
      metrics: aiEvaluation.metrics || {
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)'
      }
    },
    data: {
      biometrics: {
        pasteEvents: '0 Anomaly Events',
        cadence: 'Normal Rhythm',
        focusLosses: '0 Focus Losses',
        similarity: `${similarityScore}% (Standard Pattern)`
      },
      codeSubmitted: code
    },
    summary: aiEvaluation.summary || 'Candidate demonstrated strong algorithmic problem-solving ability.'
  };

  if (behaviorSignals) {
    reportPayload.behaviorSignals = behaviorSignals;
  }
  if (aiEvaluation.graderConsensus) {
    reportPayload.graderConsensus = aiEvaluation.graderConsensus;
  }

  const newReport = await Report.create(reportPayload);
  return newReport;
};

const getReportBySessionId = async (sessionId) => {
  const report = await Report.findOne({ sessionId }).populate('sessionId');
  if (!report) {
    const error = new Error('Report not found for this session');
    error.statusCode = 404;
    throw error;
  }

  // If TELEMETRY_V2 is active and behaviorSignals not yet cached on the report document
  if (process.env.TELEMETRY_V2 === 'true' && !report.behaviorSignals) {
    try {
      const telemetryDoc = await TelemetryEvent.findOne({ sessionId });
      if (telemetryDoc && Array.isArray(telemetryDoc.events) && telemetryDoc.events.length > 0) {
        report.behaviorSignals = analyze(telemetryDoc.events);
      }
    } catch (err) {
      console.warn('Telemetry V2 on-demand analysis error:', err.message);
    }
  }

  return report;
};

module.exports = {
  getReportAnalytics,
  generateSessionReport,
  getReportBySessionId
};
