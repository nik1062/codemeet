const express = require('express');
const { isValidDocumentId } = require('../middleware/validateObjectId');
const Session = require('../models/Session');
const { protect } = require('../middleware/authMiddleware');
const { chatWithAI, reviewCode, generateFollowUpQuestions } = require('../services/aiService');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// Middleware to check AI assistance availability based on session mode
const checkAiAvailability = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return errorResponse(res, 'sessionId is required', 400);
    }

    // Allow mock/demo sessions ONLY if DEMO_MODE=true is explicitly enabled in env
    if (process.env.DEMO_MODE === 'true' && (sessionId === 'demo' || sessionId === '204')) {
      return next();
    }

    if (!isValidDocumentId(sessionId)) {
      return errorResponse(res, 'Valid session ID is required', 400);
    }

    const session = await Session.findById(sessionId);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found or has been deleted', 404);
    }

    if (session.mode === 'Interview') {
      return errorResponse(res, 'AI assistance is disabled during interview mode.', 403);
    }

    next();
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

// POST /api/ai/chat
router.post('/chat', protect, checkAiAvailability, async (req, res) => {
  try {
    const { prompt, code, language } = req.body;
    if (!prompt) {
      return errorResponse(res, 'Prompt is required', 400);
    }

    const result = await chatWithAI({ prompt, code, language });
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// POST /api/ai/review
router.post('/review', protect, checkAiAvailability, async (req, res) => {
  try {
    const { code, language } = req.body;
    if (!code) {
      return errorResponse(res, 'Code is required', 400);
    }

    const result = await reviewCode({ code, language });
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// POST /api/ai/followup — Adaptive Code-Aware Follow-Up Probes (Interviewer in Interview mode; all in Practice/Collab)
router.post('/followup', protect, async (req, res) => {
  try {
    const { sessionId, code, language, questionTitle, executionOutput } = req.body;
    if (!sessionId) {
      return errorResponse(res, 'sessionId is required', 400);
    }

    if (!(process.env.DEMO_MODE === 'true' && (sessionId === 'demo' || sessionId === '204'))) {
      if (!isValidDocumentId(sessionId)) {
        return errorResponse(res, 'Valid session ID is required', 400);
      }
      const session = await Session.findById(sessionId);
      if (!session || session.isDeleted) {
        return errorResponse(res, 'Session not found or has been deleted', 404);
      }
      const isInterviewerOrAdmin = ['interviewer', 'super_admin', 'admin'].includes(req.user?.role) ||
        (session.createdBy && session.createdBy.toString() === req.user?._id?.toString());
      if (session.mode === 'Interview' && !isInterviewerOrAdmin) {
        return errorResponse(res, 'AI follow-up probes are restricted to interviewers during Strict Interview mode.', 403);
      }
    }

    const result = await generateFollowUpQuestions({ code, language, questionTitle, executionOutput });
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

module.exports = router;
