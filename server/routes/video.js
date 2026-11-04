const express = require('express');
const { AccessToken } = require('livekit-server-sdk');

const router = express.Router();

// GET /api/video/token?room=:id&participantName=:name&role=:role
router.get('/token', async (req, res) => {
  const roomName = req.query.room;
  const participantName = req.query.participantName;
  const role = req.query.role || 'candidate'; // 'interviewer' | 'candidate' | 'observer'

  if (!roomName || !participantName) {
    return res.status(400).json({ error: 'room and participantName are required' });
  }

  try {
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    const serverUrl = process.env.LIVEKIT_URL || null;

    if (!apiKey || !apiSecret || apiKey.includes('your_livekit')) {
      // Graceful development fallback mock token
      return res.json({
        token: `mock-jwt-token-room-${roomName}-user-${encodeURIComponent(participantName)}-role-${role}`,
        serverUrl,
        role,
        isMock: true
      });
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantName,
      name: participantName,
      metadata: JSON.stringify({ role, canEdit: role !== 'observer' })
    });

    const isObserver = role === 'observer';

    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: !isObserver,
      canPublishData: !isObserver,
      canSubscribe: true
    });

    const token = await at.toJwt();
    res.json({ token, serverUrl, role, isMock: false });
  } catch (error) {
    console.error('Error generating LiveKit token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

module.exports = router;
