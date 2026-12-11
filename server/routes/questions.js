const express = require('express');
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { sanitizeText } = require('../utils/sanitize');
const { errorResponse } = require('../utils/response');
const Question = require('../models/Question');

const router = express.Router();

const createQuestionSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(200).transform(sanitizeText),
  description: z.string().min(5, 'Description must be at least 5 characters').max(10000).transform(sanitizeText),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional().default('Medium'),
  category: z.string().max(100).optional().transform((val) => (val ? sanitizeText(val) : val)),
  starterCode: z.string().max(65536).optional(),
  testCases: z.array(z.object({
    input: z.string().max(4096).default(''),
    expectedOutput: z.string().max(4096).default(''),
    isHidden: z.boolean().optional().default(false)
  })).optional(),
  organization: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid organization ObjectId').optional()
}).strict();

router.get('/', async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    if (questions.length === 0) {
      return res.json([
        { id: 1, title: 'Two Sum', difficulty: 'Easy', category: 'Arrays' },
        { id: 2, title: 'Add Two Numbers', difficulty: 'Medium', category: 'Linked List' },
        { id: 3, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', category: 'String' },
        { id: 4, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', category: 'Arrays' }
      ]);
    }
    return res.json(questions);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const validation = createQuestionSchema.safeParse(req.body);
    if (!validation.success) {
      const issues = validation.error.issues || [];
      const firstMsg = issues[0]?.message || 'Validation failed';
      return errorResponse(res, firstMsg, 400, issues);
    }

    const { title, description, difficulty, starterCode, testCases, category, organization } = validation.data;
    const q = new Question({
      title,
      description,
      difficulty,
      starterCode,
      testCases: testCases || [],
      category,
      organization: organization || undefined,
      createdBy: req.user._id
    });
    await q.save();
    return res.status(201).json(q);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
});

module.exports = router;
