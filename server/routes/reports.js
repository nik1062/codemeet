const express = require('express');
const Report = require('../models/Report');
const Session = require('../models/Session');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/analytics', protect, async (req, res) => {
  try {
    const totalSessions = await Session.countDocuments();
    const reports = await Report.find();
    
    let totalScore = 0;
    let scoreCount = 0;
    
    reports.forEach(r => {
      if (r.evaluation && typeof r.evaluation.score === 'number') {
        totalScore += r.evaluation.score;
        scoreCount++;
      }
    });
    
    const avgScore = scoreCount > 0 ? (totalScore / scoreCount).toFixed(1) : 0;
    
    res.json({
      totalSessions,
      averageScore: Number(avgScore),
      averageDuration: "45 mins" 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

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
