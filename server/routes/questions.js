const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const Question = require('../models/Question');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    if (questions.length === 0) {
      return res.json([
        { id: 1, title: 'Two Sum', difficulty: 'Easy', category: 'Arrays' },
        { id: 2, title: 'Add Two Numbers', difficulty: 'Medium', category: 'Linked List' },
        { id: 3, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', category: 'String' },
        { id: 4, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', category: 'Arrays' },
      ]);
    }
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, description, difficulty, starterCode } = req.body;
    const q = new Question({ title, description, difficulty, starterCode, createdBy: req.user._id });
    await q.save();
    res.status(201).json(q);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
