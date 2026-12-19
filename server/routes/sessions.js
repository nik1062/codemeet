const express = require('express');
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { sanitizeText } = require('../utils/sanitize');
const {
  getUserSessions,
  createSession,
  getSessionById,
  deleteSession,
  sendSessionReminder,
  getSessionCalendarDetails
} = require('../services/sessionService');
const Session = require('../models/Session');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

const createSessionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title cannot exceed 200 characters').transform(sanitizeText),
  description: z.string().max(2000, 'Description cannot exceed 2000 characters').optional().transform((val) => (val ? sanitizeText(val) : val)),
  mode: z.enum(['Collaboration', 'Interview', 'Practice']).optional().default('Collaboration'),
  rubrics: z.array(z.object({
    criteria: z.string().min(1, 'Rubric criteria cannot be empty').max(100).transform(sanitizeText),
    weight: z.number().min(0).max(100)
  })).optional(),
  candidateEmail: z.string().email('Invalid candidate email format').optional().or(z.literal('')),
  organization: z.string().regex(/^[A-Za-z0-9_-]{4,128}$/, 'Invalid organization ID').optional(),
  language: z.enum(['python', 'javascript', 'cpp', 'java', 'typescript', 'go', 'rust']).optional().default('python'),
  syncGcal: z.boolean().optional(),
  question: z.string().regex(/^[A-Za-z0-9_-]{4,128}$/, 'Invalid question ID').optional()
}).strict();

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
    const validation = createSessionSchema.safeParse(req.body);
    if (!validation.success) {
      const issues = validation.error.issues || [];
      const firstMsg = issues[0]?.message || 'Validation failed';
      return errorResponse(res, firstMsg, 400, issues);
    }

    const payload = { ...validation.data };
    if (req.user.role === 'candidate') {
      payload.mode = 'Practice';
    }

    const session = await createSession(payload, req.user._id);
    return successResponse(res, session, {}, 201);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Get calendar invite link & payload for a session
router.get('/:id/calendar', protect, validateObjectId('id'), async (req, res) => {
  try {
    const calendar = await getSessionCalendarDetails(req.params.id);
    return successResponse(res, calendar);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Dispatch pre-interview reminder email to candidate
router.post('/:id/remind', protect, validateObjectId('id'), async (req, res) => {
  try {
    const result = await sendSessionReminder(req.params.id, req.user._id);
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Get playback snapshots, notes, and recording URL for a session
router.get('/:id/playback', protect, validateObjectId('id'), async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found', 404);
    }
    return successResponse(res, {
      sessionId: session._id,
      title: session.title,
      language: session.language,
      recordingUrl: session.recordingUrl || '',
      snapshots: session.playbackSnapshots || [],
      notes: session.playbackNotes || []
    });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// Append a keystroke DVR snapshot to a session
router.post('/:id/playback/snapshots', protect, validateObjectId('id'), async (req, res) => {
  try {
    const schema = z.object({
      timeSec: z.number().min(0),
      label: z.string().max(120).optional().default('Snapshot'),
      event: z.string().max(200).optional().default('Code Edit'),
      code: z.string().max(65536).default('')
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid snapshot payload', 400);
    }

    const session = await Session.findById(req.params.id);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found', 404);
    }
    session.playbackSnapshots.push(parsed.data);
    await session.save();
    return successResponse(res, session.playbackSnapshots, {}, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// Pin an interviewer note to a playback timestamp
router.post('/:id/playback/notes', protect, validateObjectId('id'), async (req, res) => {
  try {
    const schema = z.object({
      timeSec: z.number().min(0),
      text: z.string().min(1).max(1000).transform(sanitizeText)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid note payload', 400);
    }

    const session = await Session.findById(req.params.id);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found', 404);
    }
    const note = {
      timeSec: parsed.data.timeSec,
      text: parsed.data.text,
      author: req.user.name || req.user.email || 'Interviewer',
      createdAt: new Date()
    };
    session.playbackNotes.push(note);
    await session.save();
    return successResponse(res, session.playbackNotes, {}, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// Get structured interviewer probe stamps for a session
router.get('/:id/probes', protect, validateObjectId('id'), async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found', 404);
    }
    return successResponse(res, Array.isArray(session.probeStamps) ? session.probeStamps : []);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// Stamp a structured interviewer probe linked to timestamp and code snapshot
router.post('/:id/probes', protect, validateObjectId('id'), async (req, res) => {
  try {
    const schema = z.object({
      text: z.string().min(2).max(500).transform(sanitizeText),
      category: z.enum(['clarification', 'hint', 'complexity', 'edge_case']).optional().default('clarification'),
      timeSec: z.number().min(0).optional().default(0),
      codeSnapshot: z.string().max(10000).optional().default(''),
      lineCount: z.number().min(0).optional().default(0)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid probe payload', 400);
    }

    const session = await Session.findById(req.params.id);
    if (!session || session.isDeleted) {
      return errorResponse(res, 'Session not found', 404);
    }
    if (!Array.isArray(session.probeStamps)) {
      session.probeStamps = [];
    }
    const probe = {
      id: `probe_${Date.now()}`,
      ...parsed.data,
      author: req.user.name || req.user.email || 'Interviewer',
      createdAt: new Date().toISOString()
    };
    session.probeStamps.push(probe);
    await session.save();
    return successResponse(res, probe, {}, 201);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// Get a specific session
router.get('/:id', protect, validateObjectId('id'), async (req, res) => {
  try {
    const session = await getSessionById(req.params.id, req.user._id);
    return successResponse(res, session);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Delete a session
router.delete('/:id', protect, validateObjectId('id'), async (req, res) => {
  try {
    const result = await deleteSession(req.params.id, req.user._id);
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

module.exports = router;
