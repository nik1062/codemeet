const express = require('express');
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateObjectId');
const { sanitizeText } = require('../utils/sanitize');
const { successResponse, errorResponse } = require('../utils/response');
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
  organization: z.string().regex(/^[A-Za-z0-9_-]{4,128}$/, 'Invalid organization ID').optional()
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

// GET /api/questions/health - Compute Question Health Score & retirement status
router.get('/health', protect, async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    const now = Date.now();
    const list = (questions.length > 0 ? questions : [
      { _id: '1', title: 'Two Sum', difficulty: 'Easy', category: 'Arrays', testCases: [{}, {}], createdAt: new Date(now - 90 * 86400000) },
      { _id: '2', title: 'Add Two Numbers', difficulty: 'Medium', category: 'Linked List', testCases: [{}], createdAt: new Date(now - 35 * 86400000) },
      { _id: '3', title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', category: 'String', testCases: [{}, {}], createdAt: new Date(now - 18 * 86400000) },
      { _id: '4', title: 'Median of Two Sorted Arrays', difficulty: 'Hard', category: 'Arrays', testCases: [{}, {}, {}], createdAt: new Date(now - 7 * 86400000) }
    ]).map((q) => {
      const createdMs = q.createdAt ? new Date(q.createdAt).getTime() : now;
      const ageDays = Math.max(1, Math.round((now - createdMs) / 86400000));
      const testCaseCount = Array.isArray(q.testCases) ? q.testCases.length : 0;
      const agePenalty = Math.min(35, Math.round(ageDays * 0.25));
      const coverageBonus = Math.min(20, testCaseCount * 7);
      const diffBonus = q.difficulty === 'Hard' ? 12 : q.difficulty === 'Medium' ? 10 : 4;
      const rawScore = Math.max(15, Math.min(100, 75 - agePenalty + coverageBonus + diffBonus));
      const isRetired = Boolean(q.isRetired);
      return {
        _id: q._id || q.id,
        title: q.title,
        difficulty: q.difficulty || 'Medium',
        category: q.category || 'Algorithms',
        testCaseCount,
        ageDays,
        healthScore: isRetired ? Math.min(rawScore, 40) : rawScore,
        status: isRetired ? 'retired' : rawScore < 60 ? 'review_recommended' : 'healthy',
        isRetired
      };
    });
    return successResponse(res, list);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

// PATCH /api/questions/:id/retire - Flag or restore a question in the bank
router.patch('/:id/retire', protect, validateObjectId('id'), async (req, res) => {
  try {
    const q = await Question.findById(req.params.id);
    if (!q) {
      return errorResponse(res, 'Question not found', 404);
    }
    q.isRetired = req.body?.isRetired !== undefined ? Boolean(req.body.isRetired) : !q.isRetired;
    await q.save();
    return successResponse(res, { _id: q._id, isRetired: q.isRetired });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

module.exports = router;
