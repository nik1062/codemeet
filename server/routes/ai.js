const express = require('express');
const Session = require('../models/Session');
const { protect } = require('../middleware/authMiddleware');
const { chatWithAI, reviewCode } = require('../services/aiService');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// Middleware to check AI assistance availability based on session mode
const checkAiAvailability = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return errorResponse(res, 'sessionId is required', 400);
    }

    // Allow mock/demo sessions
    if (sessionId === 'demo' || sessionId === '204') {
      return next();
    }

    const session = await Session.findById(sessionId);
    if (!session) {
      return errorResponse(res, 'Session not found', 404);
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

module.exports = router;
