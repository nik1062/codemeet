const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  PrivacyBudgetExhaustedError,
  PrivacyBudgetLedger,
  dpBoundedMean,
  dpRate,
  dpHistogram
} = require('../privacy/differentialPrivacy');
const { getDPCohortAnalytics } = require('../services/cohortAnalyticsDP');

describe('Formal ε-Differential Privacy Engine', () => {
  it('dpBoundedMean clamps noisy outputs strictly within [min, max]', () => {
    const values = [80, 82, 78, 85, 75, 90, 70, 88];
    for (let i = 0; i < 20; i++) {
      const res = dpBoundedMean(values, { min: 0, max: 100, epsilon: 0.25 });
      assert.ok(res.value >= 0 && res.value <= 100, `Out of bounds: ${res.value}`);
      assert.equal(res.n, values.length);
    }
  });

  it('dpRate clamps proportion outputs strictly within [0, 1]', () => {
    for (let i = 0; i < 20; i++) {
      const res = dpRate(2, 10, { epsilon: 0.3 });
      assert.ok(res.value >= 0 && res.value <= 1, `Rate out of bounds: ${res.value}`);
    }
  });

  it('dpHistogram guarantees non-negative integer counts', () => {
    const hist = dpHistogram({ low: 15, moderate: 4, high: 1 }, { epsilon: 0.5 });
    for (const val of Object.values(hist)) {
      assert.ok(Number.isInteger(val) && val >= 0, `Invalid histogram bucket: ${val}`);
    }
  });

  it('PrivacyBudgetLedger blocks queries once ε budget is exhausted', () => {
    const ledger = new PrivacyBudgetLedger({ orgId: 'org-test', maxEpsilon: 2.0 });
    ledger.spend(1.2, 'q1');
    assert.equal(ledger.remainingEpsilon, 0.8);
    assert.throws(
      () => ledger.spend(1.0, 'q2'),
      PrivacyBudgetExhaustedError
    );
  });

  it('getDPCohortAnalytics returns Laplace metrics and decrements org budget', async () => {
    const sampleReports = [
      { finalScore: 84, integrityRiskLevel: 'low', plagiarismScore: 0.1 },
      { finalScore: 76, integrityRiskLevel: 'low', plagiarismScore: 0.2 },
      { finalScore: 91, integrityRiskLevel: 'moderate', plagiarismScore: 0.15 },
      { finalScore: 62, integrityRiskLevel: 'high', plagiarismScore: 0.9 }
    ];
    const orgId = `dp-unit-${Date.now()}`;
    const result = await getDPCohortAnalytics(orgId, { epsilon: 1.0, reports: sampleReports });
    assert.equal(result.mechanism, 'Laplace');
    assert.equal(result.cohortSize, 4);
    assert.ok(result.metrics.meanScore >= 0 && result.metrics.meanScore <= 100);
    assert.ok(result.metrics.plagiarismRate >= 0 && result.metrics.plagiarismRate <= 1);
    assert.equal(result.budget.spentEpsilon, 1.0);
    assert.equal(result.budget.remainingEpsilon, 3.0);
  });
});
