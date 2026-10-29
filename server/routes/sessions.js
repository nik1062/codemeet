const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getUserSessions,
  createSession,
  getSessionById,
  deleteSession,
  sendSessionReminder,
  getSessionCalendarDetails
} = require('../services/sessionService');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

// Get all sessions for the logged-in user
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await getUserSessions(req.user._id);
    return successResponse(res, sessions);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Create a new session
router.post('/', protect, async (req, res) => {
  try {
    const session = await createSession(req.body, req.user._id);
    return successResponse(res, session, {}, 201);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Get calendar invite link & payload for a session
router.get('/:id/calendar', protect, async (req, res) => {
  try {
    const calendar = await getSessionCalendarDetails(req.params.id);
    return successResponse(res, calendar);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Dispatch pre-interview reminder email to candidate
router.post('/:id/remind', protect, async (req, res) => {
  try {
    const result = await sendSessionReminder(req.params.id, req.user._id);
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Get a specific session
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await getSessionById(req.params.id, req.user._id);
    return successResponse(res, session);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Delete a session
router.delete('/:id', protect, async (req, res) => {
  try {
    const result = await deleteSession(req.params.id, req.user._id);
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

module.exports = router;
