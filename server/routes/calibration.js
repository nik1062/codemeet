const express = require('express');
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { getDb } = require('../config/firebase');
const { sanitizeText } = require('../utils/sanitize');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();
const memoryCalibrations = new Map();

function seedDefaultCalibrations() {
  if (memoryCalibrations.size > 0) return;
  memoryCalibrations.set('demo-cal-1', {
    sessionId: 'demo-cal-1',
    title: 'Two Sum Optimization — SDE-2 Round',
    candidateName: 'Alex Johnson',
    aiConsensusMedian: 88,
    submissions: [
      { reviewerId: 'rev-a', reviewerName: 'Priya Nair', score: 86, notes: 'Clean O(N) map lookup, good edge-case check.', submittedAt: '2026-12-18T11:00:00.000Z' },
      { reviewerId: 'rev-b', reviewerName: 'Daniel Brooks', score: 90, notes: 'Optimal time/space; clear explanation.', submittedAt: '2026-12-18T11:12:00.000Z' }
    ]
  });
  memoryCalibrations.set('demo-cal-2', {
    sessionId: 'demo-cal-2',
    title: 'LRU Cache Design — Backend Round',
    candidateName: 'Riya Sharma',
    aiConsensusMedian: 74,
    submissions: [
      { reviewerId: 'rev-a', reviewerName: 'Priya Nair', score: 78, notes: 'Solid DLL logic, minor pointer bug on capacity=1.', submittedAt: '2026-12-18T12:15:00.000Z' }
    ]
  });
}

function summarizeCalibration(record, viewerId) {
  const subs = Array.isArray(record.submissions) ? record.submissions : [];
  const bothSubmitted = subs.length >= 2;

  let spread = null;
  let agreementStatus = 'Awaiting Second Reviewer';
  let humanMean = null;

  if (bothSubmitted) {
    const scores = subs.map((s) => Number(s.score));
    spread = Math.abs(scores[0] - scores[1]);
    humanMean = Number(((scores[0] + scores[1]) / 2).toFixed(1));
    agreementStatus = spread <= 10 ? 'Aligned' : spread <= 18 ? 'Moderate Drift' : 'Calibration Required';
  }

  // Double-blind masking: hide other reviewer's score until >=2 submissions exist
  const visibleSubmissions = subs.map((s) => {
    if (bothSubmitted || s.reviewerId === viewerId) {
      return { ...s, masked: false };
    }
    return {
      reviewerId: s.reviewerId,
      reviewerName: 'Blind Reviewer (Locked)',
      score: null,
      notes: 'Hidden until both panel reviewers submit independently.',
      submittedAt: s.submittedAt,
      masked: true
    };
  });

  return {
    sessionId: record.sessionId,
    title: record.title,
    candidateName: record.candidateName,
    aiConsensusMedian: record.aiConsensusMedian ?? 85,
    bothSubmitted,
    spread,
    humanMean,
    agreementStatus,
    submissions: visibleSubmissions
  };
}

async function getCalibrationRecord(sessionId) {
  seedDefaultCalibrations();
  if (memoryCalibrations.has(sessionId)) {
    return memoryCalibrations.get(sessionId);
  }
  try {
    const db = getDb();
    const snap = await db.collection('calibrations').doc(sessionId).get();
    if (snap.exists) return snap.data();
  } catch {
    // ignore
  }
  return null;
}

async function submitCalibrationScore(sessionId, { reviewerId, reviewerName, score, notes, title, candidateName }) {
  seedDefaultCalibrations();
  let record = await getCalibrationRecord(sessionId);
  if (!record) {
    record = {
      sessionId,
      title: title || `Session #${sessionId}`,
      candidateName: candidateName || 'Candidate',
      aiConsensusMedian: 82,
      submissions: []
    };
  }
  const existingIdx = record.submissions.findIndex((s) => s.reviewerId === reviewerId);
  const entry = {
    reviewerId,
    reviewerName: reviewerName || 'Reviewer',
    score: Number(score),
    notes: notes || '',
    submittedAt: new Date().toISOString()
  };
  if (existingIdx >= 0) {
    record.submissions[existingIdx] = entry;
  } else {
    record.submissions.push(entry);
  }
  memoryCalibrations.set(sessionId, record);
  try {
    const db = getDb();
    await db.collection('calibrations').doc(sessionId).set(record, { merge: true });
  } catch {
    // In-memory store updated
  }
  return summarizeCalibration(record, reviewerId);
}

// GET /api/calibration
router.get('/', protect, async (req, res) => {
  try {
    seedDefaultCalibrations();
    const viewerId = req.user._id.toString();
    const items = Array.from(memoryCalibrations.values()).map((r) => summarizeCalibration(r, viewerId));
    return successResponse(res, items);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

// POST /api/calibration/:sessionId/submit
router.post('/:sessionId/submit', protect, async (req, res) => {
  try {
    const schema = z.object({
      score: z.number().min(0).max(100),
      notes: z.string().max(1000).optional().default('').transform(sanitizeText),
      title: z.string().max(200).optional().transform((v) => (v ? sanitizeText(v) : v)),
      candidateName: z.string().max(120).optional().transform((v) => (v ? sanitizeText(v) : v))
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid calibration score', 400);
    }
    const summary = await submitCalibrationScore(req.params.sessionId, {
      reviewerId: req.user._id.toString(),
      reviewerName: req.user.name || req.user.email || 'Reviewer',
      ...parsed.data
    });
    return successResponse(res, summary, {}, 201);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

module.exports = router;
module.exports.summarizeCalibration = summarizeCalibration;
module.exports.submitCalibrationScore = submitCalibrationScore;
