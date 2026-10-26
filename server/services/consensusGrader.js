/**
 * CodeMeet AI - LLM Grader Consensus Service
 * 
 * Based on research:
 * - CodEv (IEEE BigData 2024): Repeat LLM grading and check agreement to mitigate stochastic variance.
 * 
 * HARD CONSTRAINTS:
 * 1. Behind feature flag GRADER_CONSENSUS (defaults to OFF).
 * 2. When flag is OFF or if calls fail, behaves identically to single-call path.
 * 3. Never weakens Strict Interview Mode (Strict Interview Mode blocks AI assistance routes /chat and /review).
 */

const { evaluateSessionSubmission } = require('./aiService');

const DEFAULT_CONSENSUS_THRESHOLD = 15; // Maximum acceptable spread between min and max scores

/**
 * Evaluates session submission with consensus checking when enabled.
 * 
 * @param {Object} params
 * @param {string} params.code
 * @param {string} [params.language='python']
 * @param {string} [params.questionTitle='Algorithmic Problem']
 * @param {number} [params.threshold=15]
 * @returns {Promise<Object>} Final evaluation object with optional consensus metadata.
 */
async function evaluateWithConsensus({
  code,
  language = 'python',
  questionTitle = 'Algorithmic Problem',
  threshold = DEFAULT_CONSENSUS_THRESHOLD
}) {
  // If flag is OFF, execute standard single-call path directly
  if (process.env.GRADER_CONSENSUS !== 'true') {
    return evaluateSessionSubmission({ code, language, questionTitle });
  }

  try {
    // Run 3 independent evaluations concurrently
    const runs = await Promise.allSettled([
      evaluateSessionSubmission({ code, language, questionTitle }),
      evaluateSessionSubmission({ code, language, questionTitle }),
      evaluateSessionSubmission({ code, language, questionTitle })
    ]);

    const successfulEvaluations = runs
      .filter(r => r.status === 'fulfilled' && r.value && typeof r.value.score === 'number')
      .map(r => r.value);

    // If fewer than 2 succeeded, fall back gracefully to first or single call
    if (successfulEvaluations.length === 0) {
      return evaluateSessionSubmission({ code, language, questionTitle });
    }
    if (successfulEvaluations.length === 1) {
      return successfulEvaluations[0];
    }

    // Sort evaluations ascending by score to extract median
    const sorted = [...successfulEvaluations].sort((a, b) => a.score - b.score);
    const medianIndex = Math.floor(sorted.length / 2);
    const medianEvaluation = sorted[medianIndex];

    const scores = sorted.map(e => e.score);
    const minScore = scores[0];
    const maxScore = scores[scores.length - 1];
    const scoreSpread = maxScore - minScore;
    const lowAgreement = scoreSpread > threshold;

    return {
      ...medianEvaluation,
      score: medianEvaluation.score,
      graderConsensus: {
        runs: successfulEvaluations.length,
        scores,
        medianScore: medianEvaluation.score,
        scoreSpread,
        threshold,
        lowAgreement,
        agreementStatus: lowAgreement ? 'low_agreement' : 'high_agreement',
        reason: lowAgreement
          ? `Signal for review: Low grader consensus spread of ${scoreSpread} points across ${scores.length} evaluation runs (scores: [${scores.join(', ')}], threshold: ${threshold}).`
          : `High grader consensus across ${scores.length} evaluation runs (spread: ${scoreSpread} points).`
      }
    };
  } catch (err) {
    console.warn('Grader consensus evaluation failed, falling back to single call:', err.message);
    return evaluateSessionSubmission({ code, language, questionTitle });
  }
}

module.exports = {
  evaluateWithConsensus,
  DEFAULT_CONSENSUS_THRESHOLD
};
