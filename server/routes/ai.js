const express = require('express');
const Session = require('../models/Session');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Middleware to check AI assistance availability based on session mode
const checkAiAvailability = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ message: 'sessionId is required' });
    }

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (session.mode === 'Interview') {
      return res.status(403).json({ message: 'AI assistance is disabled during interview mode.' });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/ai/chat
router.post('/chat', protect, checkAiAvailability, async (req, res) => {
  const { prompt, code } = req.body;
  
  if (!prompt) {
    return res.status(400).json({ message: 'Prompt is required' });
  }

  // Simulate AI delay
  setTimeout(() => {
    res.json({
      reply: `Here is a simulated AI response to your prompt: "${prompt}".\n\nLooking at your code snippet:\n\`\`\`\n${code || '(no code provided)'}\n\`\`\`\n\nIt looks fine, but you might want to optimize it.`
    });
  }, 1000);
});

// POST /api/ai/review
router.post('/review', protect, checkAiAvailability, async (req, res) => {
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({ message: 'Code is required' });
  }

  // Simulate AI delay
  setTimeout(() => {
    // Generate some mock inline suggestions
    res.json({
      suggestions: [
        {
          line: 1,
          suggestion: 'Consider adding a docstring or comment.'
        },
        {
          line: 3,
          suggestion: 'This variable might be better declared as const.'
        }
      ]
    });
  }, 1500);
});

module.exports = router;
