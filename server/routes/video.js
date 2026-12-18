const express = require('express');
const { AccessToken } = require('livekit-server-sdk');
const { protect } = require('../middleware/authMiddleware');
const { isValidDocumentId } = require('../middleware/validateObjectId');
const Session = require('../models/Session');

const router = express.Router();

// GET /api/video/token?room=:id
router.get('/token', protect, async (req, res) => {
  const room = req.query.room || req.query.roomId;

  if (!room || !isValidDocumentId(room)) {
    return res.status(400).json({ error: 'Valid room ID is required' });
  }

  try {
    const session = await Session.findById(room);
    if (!session || session.isDeleted) {
      return res.status(404).json({ error: 'Session not found or has been deleted' });
    }

    // Server-Side Role Derivation — Ignore any client-supplied role
    let role = 'observer';
    const isCreator = session.createdBy && session.createdBy.toString() === req.user._id.toString();
    const isSuperAdmin = req.user.role === 'super_admin';
    const isCandidateEmail = session.candidateEmail &&
      session.candidateEmail.toLowerCase() === (req.user.email || '').toLowerCase();

    if (isCreator || isSuperAdmin) {
      role = 'interviewer';
    } else if (isCandidateEmail) {
      role = 'candidate';
    } else if (session.mode === 'Collaboration') {
      role = req.user.role === 'interviewer' ? 'interviewer' : 'candidate';
    } else {
      role = 'observer';
    }

    const participantName = req.user.name || req.query.participantName || 'Participant';
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const serverUrl = process.env.LIVEKIT_URL || null;

    if (!apiKey || !apiSecret || apiKey.includes('your_livekit')) {
      // Graceful development fallback mock token with server-derived role
      return res.json({
        token: `mock-jwt-token-room-${room}-user-${encodeURIComponent(participantName)}-role-${role}`,
        serverUrl,
        role,
        participantName,
        isMock: true
      });
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: `${req.user._id.toString()}-${participantName}`,
      name: participantName,
      metadata: JSON.stringify({
        userId: req.user._id.toString(),
        role,
        canEdit: role !== 'observer'
      })
    });

    const isObserver = role === 'observer';

    at.addGrant({
      roomJoin: true,
      room,
      canPublish: !isObserver,
      canPublishData: !isObserver,
      canSubscribe: true
    });

    const token = await at.toJwt();
    res.json({
      token,
      serverUrl,
      role,
      participantName,
      isMock: false
    });
  } catch (error) {
    console.error('Error generating LiveKit token:', error);
    res.status(500).json({ error: 'Failed to generate video token' });
  }
});

module.exports = router;
