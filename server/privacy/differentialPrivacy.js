/**
 * CodeMeet AI — Formal ε-Differential Privacy Engine (Laplace Mechanism)
 *
 * Provides formal differential privacy guarantees for cohort-level analytics:
 *   M(D) = f(D) + Lap(Δf / ε)
 * where Δf is the L1 global sensitivity of query f and ε is the privacy loss parameter.
 */

const crypto = require('crypto');

class PrivacyBudgetExhaustedError extends Error {
  constructor(orgId, requested, remaining) {
    super(
      `Privacy budget exhausted for organization "${orgId}": requested ε=${requested.toFixed(2)}, remaining ε=${remaining.toFixed(2)}`
    );
    this.name = 'PrivacyBudgetExhaustedError';
    this.statusCode = 429;
  }
}

/**
 * Cryptographically uniform random float in (-0.5, 0.5), avoiding exact +-0.5.
 */
function uniformSignedHalf() {
  const buf = crypto.randomBytes(6);
  const intVal = buf.readUIntBE(0, 6);
  const u = (intVal + 0.5) / 281474976710656; // (0, 1)
  return u - 0.5;
}

/**
 * Inverse CDF sampler for Lap(0, scale).
 */
function sampleLaplace(scale) {
  if (!Number.isFinite(scale) || scale < 0) {
    throw new Error('Laplace scale must be a non-negative finite number');
  }
  if (scale === 0) return 0;
  const u = uniformSignedHalf();
  return -scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
}

function addLaplaceNoise(value, sensitivity, epsilon) {
  if (!Number.isFinite(epsilon) || epsilon <= 0) {
    throw new Error('Privacy parameter epsilon must be > 0');
  }
  if (!Number.isFinite(sensitivity) || sensitivity < 0) {
    throw new Error('Sensitivity must be >= 0');
  }
  const scale = sensitivity / epsilon;
  return value + sampleLaplace(scale);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

/**
 * Differentially private bounded mean.
 * Sensitivity Δf = (max - min) / n
 */
function dpBoundedMean(values, { min = 0, max = 100, epsilon = 0.5 } = {}) {
  if (!Array.isArray(values) || values.length === 0) {
    return { value: 0, n: 0, sensitivity: 0, epsilon };
  }
  const clipped = values.map((v) => clamp(Number(v) || 0, min, max));
  const trueMean = clipped.reduce((a, b) => a + b, 0) / clipped.length;
  const sensitivity = (max - min) / clipped.length;
  const noisy = clamp(addLaplaceNoise(trueMean, sensitivity, epsilon), min, max);
  return {
    value: Number(noisy.toFixed(2)),
    n: clipped.length,
    sensitivity: Number(sensitivity.toFixed(4)),
    epsilon
  };
}

/**
 * Differentially private proportion / binary rate in [0, 1].
 * Sensitivity Δf = 1 / n
 */
function dpRate(positiveCount, totalCount, { epsilon = 0.25 } = {}) {
  if (!totalCount || totalCount <= 0) {
    return { value: 0, n: 0, sensitivity: 0, epsilon };
  }
  const trueRate = clamp(positiveCount / totalCount, 0, 1);
  const sensitivity = 1 / totalCount;
  const noisy = clamp(addLaplaceNoise(trueRate, sensitivity, epsilon), 0, 1);
  return {
    value: Number(noisy.toFixed(4)),
    n: totalCount,
    sensitivity: Number(sensitivity.toFixed(4)),
    epsilon
  };
}

/**
 * Differentially private histogram via parallel composition (Δf = 1 per disjoint bin).
 */
function dpHistogram(countsMap, { epsilon = 0.25 } = {}) {
  const result = {};
  for (const [bucket, count] of Object.entries(countsMap || {})) {
    const noisy = Math.max(0, Math.round(addLaplaceNoise(Number(count) || 0, 1, epsilon)));
    result[bucket] = noisy;
  }
  return result;
}

class PrivacyBudgetLedger {
  constructor({ orgId, maxEpsilon = 4.0, spentEpsilon = 0, windowDays = 30, resetAt = null, queries = [] } = {}) {
    this.orgId = orgId || 'default';
    this.maxEpsilon = maxEpsilon;
    this.spentEpsilon = Number(spentEpsilon) || 0;
    this.windowDays = windowDays;
    this.resetAt = resetAt || new Date(Date.now() + windowDays * 86400 * 1000).toISOString();
    this.queries = Array.isArray(queries) ? queries : [];
  }

  get remainingEpsilon() {
    return Math.max(0, Number((this.maxEpsilon - this.spentEpsilon).toFixed(4)));
  }

  maybeRefreshWindow() {
    if (Date.now() >= new Date(this.resetAt).getTime()) {
      this.spentEpsilon = 0;
      this.queries = [];
      this.resetAt = new Date(Date.now() + this.windowDays * 86400 * 1000).toISOString();
    }
  }

  canSpend(epsilon) {
    this.maybeRefreshWindow();
    return this.spentEpsilon + epsilon <= this.maxEpsilon + 1e-9;
  }

  spend(epsilon, queryName = 'cohort_analytics') {
    this.maybeRefreshWindow();
    if (!Number.isFinite(epsilon) || epsilon <= 0) {
      throw new Error('Epsilon must be positive');
    }
    if (!this.canSpend(epsilon)) {
      throw new PrivacyBudgetExhaustedError(this.orgId, epsilon, this.remainingEpsilon);
    }
    this.spentEpsilon = Number((this.spentEpsilon + epsilon).toFixed(4));
    this.queries.push({
      queryName,
      epsilon,
      timestamp: new Date().toISOString()
    });
    if (this.queries.length > 50) {
      this.queries = this.queries.slice(-50);
    }
    return this.remainingEpsilon;
  }

  toJSON() {
    return {
      orgId: this.orgId,
      maxEpsilon: this.maxEpsilon,
      spentEpsilon: this.spentEpsilon,
      remainingEpsilon: this.remainingEpsilon,
      windowDays: this.windowDays,
      resetAt: this.resetAt,
      queries: this.queries
    };
  }
}

module.exports = {
  PrivacyBudgetExhaustedError,
  PrivacyBudgetLedger,
  sampleLaplace,
  addLaplaceNoise,
  dpBoundedMean,
  dpRate,
  dpHistogram
};
