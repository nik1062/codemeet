const express = require('express');
const Session = require('../models/Session');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all sessions for the logged-in user
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new session
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, mode } = req.body;
    
    const session = await Session.create({
      title,
      description,
      mode: mode || 'Collaboration',
      createdBy: req.user._id
    });
    
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific session
router.get('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    
    // Check if user is authorized to view this session
    // (Depending on requirements, maybe only creator can view it)
    if (session.createdBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a session
router.delete('/:id', protect, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    
    if (session.createdBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await Session.findByIdAndDelete(req.params.id);
    res.json({ message: 'Session removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
