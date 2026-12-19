const express = require('express');
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const Report = require('../models/Report');
const { sanitizeText } = require('../utils/sanitize');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router({ mergeParams: true });
const overridesStore = new Map();

function computeFairnessMetrics(reports = [], overrides = []) {
  const total = reports.length;
  let flaggedCount = 0;
  let highRiskCount = 0;
  let slowAiFlagged = 0;

  for (const r of reports) {
    const level = (r.integrityRiskLevel || r.telemetrySummary?.riskLevel || 'low').toLowerCase();
    if (level !== 'low') flaggedCount += 1;
    if (level === 'high') highRiskCount += 1;
    if (r.telemetrySummary?.mlClassification?.predictedClass === 'Slow-Typed AI') {
      slowAiFlagged += 1;
    }
  }

  const clearedOverrides = overrides.filter((o) => o.decision === 'cleared_false_positive').length;
  const effectiveFlagRatePct = total > 0 ? Number((((flaggedCount - clearedOverrides) / total) * 100).toFixed(1)) : 0;

  return {
    totalSessionsAudited: total,
    advisoryFlagsRaised: flaggedCount,
    highRiskFlags: highRiskCount,
    slowAiFlags: slowAiFlagged,
    humanClearedOverrides: clearedOverrides,
    effectiveFlagRatePct: Math.max(0, effectiveFlagRatePct),
    compliancePolicy: 'Advisory-only telemetry; human review required before any adverse decision (EU AI Act aligned).',
    overrides: overrides.slice(-20).reverse()
  };
}

// GET /api/org/:orgId/fairness
router.get('/', protect, async (req, res) => {
  try {
    const orgId = req.params.orgId || 'default';
    let reports = [];
    try {
      reports = await Report.find();
    } catch {
      reports = [];
    }
    const overrides = overridesStore.get(orgId) || [];
    const metrics = computeFairnessMetrics(reports, overrides);
    return successResponse(res, metrics);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

// POST /api/org/:orgId/fairness/override
router.post('/override', protect, async (req, res) => {
  try {
    const schema = z.object({
      sessionId: z.string().min(1).max(128),
      reason: z.string().min(3).max(400).transform(sanitizeText),
      decision: z.enum(['cleared_false_positive', 'confirmed_review']).default('cleared_false_positive')
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid override payload', 400);
    }
    const orgId = req.params.orgId || 'default';
    const list = overridesStore.get(orgId) || [];
    const entry = {
      id: `ovr_${Date.now()}`,
      ...parsed.data,
      reviewer: req.user.name || req.user.email || 'Reviewer',
      createdAt: new Date().toISOString()
    };
    list.push(entry);
    overridesStore.set(orgId, list);
    return successResponse(res, entry, {}, 201);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

module.exports = router;
module.exports.computeFairnessMetrics = computeFairnessMetrics;
