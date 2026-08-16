const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const questions = [
    { id: 1, title: 'Two Sum', difficulty: 'Easy', category: 'Arrays' },
    { id: 2, title: 'Add Two Numbers', difficulty: 'Medium', category: 'Linked List' },
    { id: 3, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', category: 'String' },
    { id: 4, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', category: 'Arrays' },
  ];
  res.json(questions);
});

module.exports = router;
