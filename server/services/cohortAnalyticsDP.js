const { getDb } = require('../config/firebase');
const Report = require('../models/Report');
const {
  PrivacyBudgetLedger,
  dpBoundedMean,
  dpRate,
  dpHistogram
} = require('../privacy/differentialPrivacy');

const memoryBudgets = new Map();

async function getBudgetLedger(orgId) {
  try {
    const db = getDb();
    const ref = db.collection('organizations').doc(orgId).collection('meta').doc('privacyBudget');
    const snap = await ref.get();
    if (snap.exists) {
      return new PrivacyBudgetLedger({ orgId, ...snap.data() });
    }
  } catch {
    // Fallback to in-memory ledger when Firestore is unavailable (e.g. unit tests)
  }

  if (!memoryBudgets.has(orgId)) {
    memoryBudgets.set(orgId, new PrivacyBudgetLedger({ orgId }));
  }
  return memoryBudgets.get(orgId);
}

async function saveBudgetLedger(orgId, ledger) {
  memoryBudgets.set(orgId, ledger);
  try {
    const db = getDb();
    const ref = db.collection('organizations').doc(orgId).collection('meta').doc('privacyBudget');
    await ref.set(ledger.toJSON(), { merge: true });
  } catch {
    // In-memory store already updated
  }
}

async function resetBudgetLedger(orgId) {
  const fresh = new PrivacyBudgetLedger({ orgId });
  await saveBudgetLedger(orgId, fresh);
  return fresh.toJSON();
}

async function fetchCohortReports(orgId, injectedReports = null) {
  if (Array.isArray(injectedReports)) {
    return injectedReports;
  }
  const allReports = await Report.find();
  if (!orgId || orgId === 'default' || orgId === 'all') {
    return allReports;
  }
  const orgFiltered = allReports.filter((r) => r.organization === orgId);
  return orgFiltered.length > 0 ? orgFiltered : allReports;
}

/**
 * Computes formally ε-Differentially Private cohort metrics.
 * Splits total query budget ε across 3 sequential/parallel releases:
 *   - 0.40ε: mean final score
 *   - 0.30ε: integrity risk histogram (parallel composition across disjoint buckets)
 *   - 0.30ε: plagiarism flag rate
 */
async function getDPCohortAnalytics(orgId = 'default', { epsilon = 1.0, reports: injectedReports = null } = {}) {
  const eps = Number(epsilon);
  if (!Number.isFinite(eps) || eps <= 0 || eps > 4.0) {
    const err = new Error('Epsilon must be between 0.05 and 4.0');
    err.statusCode = 400;
    throw err;
  }

  const ledger = await getBudgetLedger(orgId);
  ledger.spend(eps, 'cohort_analytics_dp');
  await saveBudgetLedger(orgId, ledger);

  const reports = await fetchCohortReports(orgId, injectedReports);
  const scores = reports.map((r) => Number(r.finalScore ?? r.score ?? 75));

  const riskBuckets = { low: 0, moderate: 0, high: 0 };
  let plagiarizedCount = 0;

  for (const r of reports) {
    const level = (r.integrityRiskLevel || r.telemetrySummary?.riskLevel || 'low').toLowerCase();
    if (level === 'high') riskBuckets.high += 1;
    else if (level === 'moderate') riskBuckets.moderate += 1;
    else riskBuckets.low += 1;

    const sim = Number(r.plagiarismScore ?? r.plagiarism?.similarityScore ?? 0);
    if (sim >= 0.85 || r.plagiarism?.flagged) {
      plagiarizedCount += 1;
    }
  }

  const epsScore = Number((eps * 0.4).toFixed(4));
  const epsHist = Number((eps * 0.3).toFixed(4));
  const epsPlag = Number((eps - epsScore - epsHist).toFixed(4));

  const dpMean = dpBoundedMean(scores, { min: 0, max: 100, epsilon: epsScore });
  const dpRiskHist = dpHistogram(riskBuckets, { epsilon: epsHist });
  const dpPlagRate = dpRate(plagiarizedCount, reports.length, { epsilon: epsPlag });

  return {
    mechanism: 'Laplace',
    epsilonUsed: eps,
    cohortSize: reports.length,
    metrics: {
      meanScore: dpMean.value,
      integrityHistogram: dpRiskHist,
      plagiarismRate: dpPlagRate.value
    },
    budget: ledger.toJSON()
  };
}

module.exports = {
  getBudgetLedger,
  resetBudgetLedger,
  getDPCohortAnalytics
};
