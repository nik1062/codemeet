const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getReportAnalytics,
  generateSessionReport,
  getReportBySessionId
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
    const report = await getReportBySessionId(sessionId);
    return successResponse(res, report);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

module.exports = router;
