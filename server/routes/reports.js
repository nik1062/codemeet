const express = require('express');
const Report = require('../models/Report');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/reports/:sessionId
// Fetch the completed report from MongoDB
router.get('/:sessionId', protect, async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const report = await Report.findOne({ sessionId }).populate('sessionId');
    
    if (!report) {
      return res.status(404).json({ message: 'Report not found for this session' });
    }

    res.status(200).json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
