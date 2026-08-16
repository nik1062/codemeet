const express = require('express');
const { AccessToken } = require('livekit-server-sdk');

const router = express.Router();

// GET /api/video/token?room=:id&participantName=:name
router.get('/token', async (req, res) => {
  const roomName = req.query.room;
  const participantName = req.query.participantName;

  if (!roomName || !participantName) {
    return res.status(400).json({ error: 'room and participantName are required' });
  }

  try {
    // You should set these in your .env file
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantName,
      name: participantName,
    });

    at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });

    const token = await at.toJwt();
    res.json({ token });
  } catch (error) {
    console.error('Error generating LiveKit token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

module.exports = router;
