const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  getBudgetLedger,
  resetBudgetLedger,
  getDPCohortAnalytics
} = require('../services/cohortAnalyticsDP');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router({ mergeParams: true });

// GET /api/org/:orgId/analytics/dp?epsilon=1.0
router.get('/dp', protect, async (req, res) => {
  try {
    const orgId = req.params.orgId || 'default';
    const epsilon = req.query.epsilon !== undefined ? Number(req.query.epsilon) : 1.0;
    const result = await getDPCohortAnalytics(orgId, { epsilon });
    return successResponse(res, result);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// GET /api/org/:orgId/analytics/dp/budget
router.get('/dp/budget', protect, async (req, res) => {
  try {
    const orgId = req.params.orgId || 'default';
    const ledger = await getBudgetLedger(orgId);
    return successResponse(res, ledger.toJSON());
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// POST /api/org/:orgId/analytics/dp/reset
router.post('/dp/reset', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin' && req.user.role !== 'interviewer') {
      return errorResponse(res, 'Forbidden: Admin or Interviewer role required to reset privacy budget', 403);
    }
    const orgId = req.params.orgId || 'default';
    const budget = await resetBudgetLedger(orgId);
    return successResponse(res, budget);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

module.exports = router;
