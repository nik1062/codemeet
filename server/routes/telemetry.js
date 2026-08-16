const express = require('express');
const Report = require('../models/Report');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/sessions/:id/telemetry
// Accepts an array of behavioral events (paste bursts, typing cadence)
router.post('/:id/telemetry', protect, async (req, res) => {
  try {
    const { id: sessionId } = req.params;
    const { events } = req.body; // Expecting an array of events
    
    if (!events || !Array.isArray(events)) {
      return res.status(400).json({ message: 'Events array is required' });
    }

    // Find or create report for this session
    let report = await Report.findOne({ sessionId });
    
    if (!report) {
      report = new Report({ sessionId, telemetry: events });
    } else {
      // Append new events to existing telemetry
      report.telemetry = report.telemetry.concat(events);
    }
    
    await report.save();
    
    res.status(200).json({ message: 'Telemetry saved successfully', report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/sessions/:id/evaluate
// Simulates an LLM call to evaluate final submitted code
router.post('/:id/evaluate', protect, async (req, res) => {
  try {
    const { id: sessionId } = req.params;
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ message: 'Code is required for evaluation' });
    }

    // Find or create report
    let report = await Report.findOne({ sessionId });
    if (!report) {
      report = new Report({ sessionId });
    }

    // Simulate LLM delay and return assessment
    setTimeout(async () => {
      try {
        // Mock LLM assessment
        const mockAssessment = {
          score: Math.floor(Math.random() * 41) + 60, // random score between 60-100
          feedback: 'The code meets most requirements but could use better variable naming. Good algorithm choices overall.',
          metrics: {
            readability: 'Good',
            efficiency: 'O(n log n)',
            bugsFound: 0
          }
        };

        report.evaluation = mockAssessment;
        await report.save();
        
        res.status(200).json(mockAssessment);
      } catch (err) {
        res.status(500).json({ message: 'Error saving mock evaluation' });
      }
    }, 2000); // 2 second delay to simulate API call
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
