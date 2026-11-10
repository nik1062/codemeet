const express = require('express');
const mongoose = require('mongoose');
const { protect } = require('../middleware/authMiddleware');
const Session = require('../models/Session');
const {
  getReportAnalytics,
  generateSessionReport,
  getReportBySessionId,
  sanitizeReportForCandidate
} = require('../services/reportService');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// GET /api/reports/analytics
router.get('/analytics', protect, async (req, res) => {
  try {
    const analytics = await getReportAnalytics();
    return successResponse(res, analytics);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// POST /api/reports/generate
router.post('/generate', protect, async (req, res) => {
  try {
    const { sessionId, code, telemetryData } = req.body;
    if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
      return errorResponse(res, 'Valid session ObjectId is required', 400);
    }

    const session = await Session.findById(sessionId);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found or has been deleted', 404);
    }

    // Role verification
    const isCreator = session.createdBy && session.createdBy.toString() === req.user._id.toString();
    const isSuperAdmin = req.user.role === 'super_admin';
    const isCandidate = session.candidateEmail &&
      session.candidateEmail.toLowerCase() === (req.user.email || '').toLowerCase();
    const isInterviewerRole = req.user.role === 'interviewer';

    if (!isCreator && !isSuperAdmin && !isCandidate && !isInterviewerRole) {
      return errorResponse(res, 'Forbidden: Not authorized to generate report for this session', 403);
    }

    const report = await generateSessionReport({ sessionId, code, telemetryData });
    return successResponse(res, report, {}, 201);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// GET /api/reports/:sessionId
router.get('/:sessionId', protect, async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
      return errorResponse(res, 'Valid session ObjectId is required', 400);
    }

    const session = await Session.findById(sessionId);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found or has been deleted', 404);
    }

    // Role verification
    const isCreator = session.createdBy && session.createdBy.toString() === req.user._id.toString();
    const isSuperAdmin = req.user.role === 'super_admin';
    const isCandidate = session.candidateEmail &&
      session.candidateEmail.toLowerCase() === (req.user.email || '').toLowerCase();
    const isInterviewerRole = req.user.role === 'interviewer';

    if (!isCreator && !isSuperAdmin && !isCandidate && !isInterviewerRole) {
      return errorResponse(res, 'Forbidden: You are not authorized to view this interview report', 403);
    }

    const report = await getReportBySessionId(sessionId);

    // If requester is candidate and not creator/admin, return sanitized report
    if (isCandidate && !isCreator && !isSuperAdmin) {
      const sanitized = sanitizeReportForCandidate(report);
      return successResponse(res, sanitized);
    }

    return successResponse(res, report);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

module.exports = router;
