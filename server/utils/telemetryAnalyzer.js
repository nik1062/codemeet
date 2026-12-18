/**
 * CodeMeet AI - Pure Behavioral Telemetry Analyzer (Version 1 & 2)
 * 
 * Based on research:
 * - Kundu et al. (IEEE IJCB 2024): Keystroke Dynamics Against Academic Dishonesty in the Age of LLMs.
 * 
 * HARD REQUIREMENTS:
 * 1. Pure function with no side effects. Does not mutate inputs or touch room/editor/grade.
 * 2. Privacy-first: analyzes timing, categories, lengths, and lines only.
 * 3. Human-assistive signals only: wording strictly states "signal for review", never "cheating" or "AI detected".
 * 4. Advisory only disclaimer: final decision remains with human interviewers.
 */

const { predictCognitiveClass } = require('../ml/cognitiveClassifier');

const DEFAULT_THRESHOLDS = {
  largePasteChars: 150,          // Single paste exceeding this size triggers a review signal
  unusuallyFastIkiMs: 35,        // Median inter-key interval under 35ms indicates script or automated emulation
  minKeystrokesForCadence: 40,   // Minimum keystroke samples required before evaluating cadence
  excessiveTabSwitches: 5,       // Window unfocus count triggering review signal
  burstLengthMax: 120,           // Burst of unbroken typing exceeding 120 keys without any pause
  lowCorrectionRatio: 0.015,     // Under 1.5% backspace ratio across significant typing (>80 keys)
  minKeysForCorrectionCheck: 80
};

const ADVISORY_DISCLAIMER = "Advisory only, final decision is human.";

/**
 * Calculates median and percentiles from an array of numbers.
 */
function getPercentile(sortedValues, percentile) {
  if (!sortedValues || sortedValues.length === 0) return 0;
  const index = (percentile / 100) * (sortedValues.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;
  if (lower === upper) return sortedValues[lower];
  return Math.round(sortedValues[lower] * (1 - weight) + sortedValues[upper] * weight);
}

function formatTime(timestamp) {
  if (!timestamp) return 'unknown time';
  const d = new Date(timestamp);
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Pure analyzer function.
 * @param {Array<Object>} rawEvents - Array of validated telemetry events.
 * @param {Object} [customThresholds] - Optional threshold overrides.
 * @returns {Object} { analyzerVersion: 1, metrics, flags, riskScore, riskLevel, reasons, disclaimer }
 */
function analyze(rawEvents = [], customThresholds = {}) {
  const thresholds = { ...DEFAULT_THRESHOLDS, ...customThresholds };

  // Guard against null/invalid input
  const events = Array.isArray(rawEvents)
    ? [...rawEvents].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
    : [];

  // 1. Filter Keydowns & Calculate Inter-Key Intervals (IKI)
  const keydownEvents = events.filter(e => e.type === 'key' && e.action === 'down');
  const ikis = [];
  const lineBoundaryPauses = [];
  const burstLengths = [];

  let currentBurstLength = 0;
  const BURST_PAUSE_THRESHOLD_MS = 1500; // >1.5s idle signifies end of typing burst

  let backspaceCount = 0;
  let totalKeyCount = keydownEvents.length;

  for (let i = 0; i < keydownEvents.length; i++) {
    const current = keydownEvents[i];
    if (current.category === 'backspace') {
      backspaceCount++;
    }

    if (i > 0) {
      const prev = keydownEvents[i - 1];
      const diff = current.timestamp - prev.timestamp;

      // Filter out long idling periods (> 8 seconds) from typing cadence calculations
      if (diff >= 0 && diff <= 8000) {
        ikis.push(diff);
      }

      // Check for pauses around line boundaries (Enter keys)
      if (prev.category === 'enter' || current.category === 'enter') {
        if (diff >= 0 && diff <= 10000) {
          lineBoundaryPauses.push(diff);
        }
      }

      // Typing bursts
      if (diff <= BURST_PAUSE_THRESHOLD_MS) {
        currentBurstLength++;
      } else {
        if (currentBurstLength > 0) {
          burstLengths.push(currentBurstLength + 1);
        }
        currentBurstLength = 0;
      }
    }
  }

  // Push final burst
  if (currentBurstLength > 0) {
    burstLengths.push(currentBurstLength + 1);
  } else if (keydownEvents.length === 1) {
    burstLengths.push(1);
  }

  ikis.sort((a, b) => a - b);
  lineBoundaryPauses.sort((a, b) => a - b);

  const medianIki = getPercentile(ikis, 50);
  const p90Iki = getPercentile(ikis, 90);
  const meanIki = ikis.length > 0 ? ikis.reduce((a, b) => a + b, 0) / ikis.length : 0;
  const stdIki = ikis.length > 1
    ? Math.sqrt(ikis.reduce((sum, v) => sum + Math.pow(v - meanIki, 2), 0) / ikis.length)
    : 0;
  const ikiCv = meanIki > 0 ? Number((stdIki / meanIki).toFixed(3)) : 0;

  const meanBurstLength = burstLengths.length > 0
    ? Number((burstLengths.reduce((a, b) => a + b, 0) / burstLengths.length).toFixed(1))
    : 0;
  const maxBurstLength = burstLengths.length > 0 ? Math.max(...burstLengths) : 0;

  const medianLineBoundaryPause = getPercentile(lineBoundaryPauses, 50);
  const meanLineBoundaryPause = lineBoundaryPauses.length > 0
    ? Math.round(lineBoundaryPauses.reduce((a, b) => a + b, 0) / lineBoundaryPauses.length)
    : 0;

  // 2. Backspace / Correction Ratio
  const backspaceRatio = totalKeyCount > 0
    ? Number((backspaceCount / totalKeyCount).toFixed(4))
    : 0;

  // 3. Jumps to earlier lines to edit
  let maxLineReached = 1;
  let earlierLineJumps = 0;
  const contentChanges = events.filter(e => e.type === 'content_change');

  contentChanges.forEach((change) => {
    const line = change.line || 1;
    if (line > maxLineReached) {
      maxLineReached = line;
    } else if (line < maxLineReached - 1 && (change.insertLength > 0 || change.deleteLength > 0)) {
      earlierLineJumps++;
    }
  });

  const linearityIndex = contentChanges.length > 0
    ? Number(Math.max(0, Math.min(1, 1 - (earlierLineJumps / Math.max(1, contentChanges.length * 0.2)))).toFixed(3))
    : 1;

  // 4. Paste Metrics
  const pasteEvents = events.filter(e => e.type === 'paste');
  let totalPastedCharacters = 0;
  let largestSinglePaste = 0;
  let largestPasteTimestamp = null;

  pasteEvents.forEach((p) => {
    const len = p.length || 0;
    totalPastedCharacters += len;
    if (len > largestSinglePaste) {
      largestSinglePaste = len;
      largestPasteTimestamp = p.timestamp;
    }
  });

  // 5. Tab / Window Visibility Changes
  const visibilityEvents = events.filter(e => e.type === 'visibility' && e.state === 'hidden');
  const tabSwitchCount = visibilityEvents.length;
  const firstTabSwitchTimestamp = visibilityEvents.length > 0 ? visibilityEvents[0].timestamp : null;

  // 6. Generate Rule-Based Flags and Structured Explainable Reasons
  const flags = [];
  const reasons = [];

  // Reason 1: Large single paste burst
  if (largestSinglePaste >= thresholds.largePasteChars) {
    const timeStr = formatTime(largestPasteTimestamp);
    const explanation = `Large paste burst: ${largestSinglePaste} characters inserted in a single action at ${timeStr} (threshold: >${thresholds.largePasteChars} chars).`;
    
    flags.push({
      id: 'SIGNAL_LARGE_PASTE',
      severity: 'warning',
      timestamp: largestPasteTimestamp,
      reason: `Signal for review: ${largestSinglePaste} characters inserted in one paste at ${timeStr} (threshold: >${thresholds.largePasteChars} characters).`
    });

    reasons.push({
      type: 'large_paste_burst',
      severity: largestSinglePaste >= 300 ? 'high' : 'warning',
      timestamp: largestPasteTimestamp,
      explanation
    });
  }

  // Reason 2: Rapid automated cadence / sudden typing rhythm change
  if (totalKeyCount >= thresholds.minKeystrokesForCadence && medianIki > 0 && medianIki < thresholds.unusuallyFastIkiMs) {
    const severity = medianIki < 20 ? 'high' : 'warning';
    const explanation = `Sudden typing-rhythm change: Typing cadence is unusually rapid with median IKI of ${medianIki}ms across ${totalKeyCount} keystrokes (threshold: <${thresholds.unusuallyFastIkiMs}ms).`;

    flags.push({
      id: 'SIGNAL_RAPID_CADENCE',
      severity,
      reason: `Signal for review: ${explanation}`
    });

    reasons.push({
      type: 'typing_rhythm_anomaly',
      severity,
      timestamp: keydownEvents[0]?.timestamp || null,
      explanation
    });
  }

  // Reason 3: Unusually uniform inter-key timing (robotic or script emulation)
  if (totalKeyCount >= thresholds.minKeystrokesForCadence && medianIki > 0 && p90Iki > 0) {
    const ratio = p90Iki / Math.max(1, medianIki);
    if (ratio < 1.15 && ikis.length >= thresholds.minKeystrokesForCadence) {
      const explanation = `Unusually uniform inter-key timing: Median IKI is ${medianIki}ms and P90 is ${p90Iki}ms (dispersion ratio: ${ratio.toFixed(2)}), exhibiting mechanical consistency.`;
      
      reasons.push({
        type: 'uniform_inter_key_timing',
        severity: 'warning',
        timestamp: keydownEvents[0]?.timestamp || null,
        explanation
      });
    }
  }

  // Reason 4: High burst length without organic pauses
  if (maxBurstLength >= thresholds.burstLengthMax) {
    const explanation = `Sustained typing burst: Continuous input of ${maxBurstLength} keystrokes observed without normal thinking pauses (threshold: >${thresholds.burstLengthMax} keys).`;

    flags.push({
      id: 'SIGNAL_SUSTAINED_BURST',
      severity: 'info',
      reason: `Signal for review: ${explanation}`
    });

    reasons.push({
      type: 'sustained_burst',
      severity: 'info',
      timestamp: null,
      explanation
    });
  }

  // Reason 5: Near-zero correction ratio on substantial code entry
  if (totalKeyCount >= thresholds.minKeysForCorrectionCheck && backspaceRatio < thresholds.lowCorrectionRatio) {
    const explanation = `Minimal revision activity: Backspace ratio of ${(backspaceRatio * 100).toFixed(1)}% across ${totalKeyCount} keystrokes.`;

    flags.push({
      id: 'SIGNAL_LOW_CORRECTIONS',
      severity: 'info',
      reason: `Signal for review: ${explanation}`
    });

    reasons.push({
      type: 'low_corrections',
      severity: 'info',
      timestamp: null,
      explanation
    });
  }

  // Reason 6: Frequent tab / window unfocus
  if (tabSwitchCount >= thresholds.excessiveTabSwitches) {
    const severity = tabSwitchCount >= 10 ? 'high' : 'warning';
    const explanation = `Repeated tab/focus loss: ${tabSwitchCount} tab or window switch events detected during the session (threshold: >=${thresholds.excessiveTabSwitches}).`;

    flags.push({
      id: 'SIGNAL_TAB_SWITCHES',
      severity: 'info',
      reason: `Signal for review: ${explanation}`
    });

    reasons.push({
      type: 'tab_focus_loss',
      severity,
      timestamp: firstTabSwitchTimestamp,
      explanation
    });
  }

  // Reason 7: Large paste followed by virtually no subsequent edits
  if (largestSinglePaste >= thresholds.largePasteChars && earlierLineJumps === 0 && backspaceCount < 3) {
    const explanation = `Unmodified insertion: Large code insertion of ${largestSinglePaste} characters with near-zero subsequent revisions (0 line jumps, ${backspaceCount} backspaces).`;

    flags.push({
      id: 'SIGNAL_UNMODIFIED_INSERTION',
      severity: 'warning',
      reason: `Signal for review: ${explanation}`
    });

    reasons.push({
      type: 'unmodified_code_insertion',
      severity: 'warning',
      timestamp: largestPasteTimestamp,
      explanation
    });
  }

  // Reason 8: Zero-Paste Slow-Typed AI Transcription Signal (Novel Cognitive Forensics)
  const zeroPasteTranscriptionSignal =
    totalKeyCount >= 60 &&
    pasteEvents.length === 0 &&
    ikiCv > 0 &&
    ikiCv < 0.32 &&
    linearityIndex >= 0.88 &&
    backspaceRatio < 0.03;

  if (zeroPasteTranscriptionSignal) {
    const explanation = `Zero-paste monotonic transcription pattern: Low IKI variance (CV=${ikiCv}), high top-down linearity (${(linearityIndex * 100).toFixed(0)}%), and minimal backtracking (${(backspaceRatio * 100).toFixed(1)}% backspaces) with 0 paste events.`;

    flags.push({
      id: 'SIGNAL_ZERO_PASTE_TRANSCRIPTION',
      severity: 'warning',
      reason: `Signal for review: ${explanation}`
    });

    reasons.push({
      type: 'zero_paste_transcription_signal',
      severity: 'warning',
      timestamp: keydownEvents[0]?.timestamp || null,
      explanation
    });
  }

  // Live ML Cognitive Keystroke Classification (scikit-learn exported model)
  const totalTypedOrPasted = Math.max(1, totalKeyCount + totalPastedCharacters);
  const pasteRatio = Math.min(1, totalPastedCharacters / totalTypedOrPasted);
  const linePauseRatio = medianIki > 0 ? Number((meanLineBoundaryPause / medianIki).toFixed(2)) : 1;
  const mlClassification = totalKeyCount >= 20
    ? predictCognitiveClass({
        iki_cv: ikiCv,
        median_iki_ms: medianIki,
        linearity_index: linearityIndex,
        backspace_ratio: backspaceRatio,
        line_pause_ratio: linePauseRatio,
        paste_ratio: pasteRatio,
        tab_switches: tabSwitchCount
      })
    : null;

  if (
    mlClassification &&
    mlClassification.predictedClass === 'Slow-Typed AI' &&
    mlClassification.confidence >= 75 &&
    backspaceRatio < 0.06 &&
    !zeroPasteTranscriptionSignal
  ) {
    flags.push({
      id: 'SIGNAL_ML_SLOW_AI',
      severity: 'warning',
      reason: `Signal for review: ML Cognitive Classifier flagged Slow-Typed AI pattern (${mlClassification.confidence}% confidence).`
    });
    reasons.push({
      type: 'zero_paste_transcription_signal',
      severity: 'warning',
      timestamp: keydownEvents[0]?.timestamp || null,
      explanation: `ML Cognitive Forensics Classifier (${mlClassification.modelType}) predicted Slow-Typed AI with ${mlClassification.confidence}% confidence (CV_IKI=${ikiCv}, Linearity=${(linearityIndex * 100).toFixed(0)}%).`
    });
  }

  // 7. Calculate calibrated risk score (0-100) based on explainable reasons
  let calculatedScore = 5; // Clean baseline
  if (reasons.length > 0) {
    reasons.forEach(r => {
      if (r.type === 'large_paste_burst') {
        calculatedScore += r.severity === 'high' ? 45 : 30;
      } else if (r.type === 'typing_rhythm_anomaly') {
        calculatedScore += r.severity === 'high' ? 35 : 25;
      } else if (r.type === 'uniform_inter_key_timing') {
        calculatedScore += 20;
      } else if (r.type === 'tab_focus_loss') {
        calculatedScore += r.severity === 'high' ? 25 : 15;
      } else if (r.type === 'unmodified_code_insertion') {
        calculatedScore += 15;
      } else if (r.type === 'sustained_burst') {
        calculatedScore += 10;
      } else if (r.type === 'low_corrections') {
        calculatedScore += 10;
      } else if (r.type === 'zero_paste_transcription_signal') {
        calculatedScore += 35;
      }
    });
  }

  const finalScore = Math.min(100, Math.max(0, calculatedScore));
  const riskLevel = finalScore <= 25 ? 'low' : finalScore <= 60 ? 'moderate' : 'high';

  return {
    analyzerVersion: 1,
    riskScore: finalScore,
    riskLevel,
    reasons,
    disclaimer: ADVISORY_DISCLAIMER,
    metrics: {
      interKeyInterval: {
        medianMs: medianIki,
        p90Ms: p90Iki,
        sampleSize: ikis.length
      },
      typingBursts: {
        meanLength: meanBurstLength,
        maxLength: maxBurstLength,
        totalBursts: burstLengths.length
      },
      lineBoundaryPauses: {
        medianMs: medianLineBoundaryPause,
        meanMs: meanLineBoundaryPause,
        count: lineBoundaryPauses.length
      },
      backspaceCorrection: {
        ratio: backspaceRatio,
        backspaceCount,
        totalKeyCount
      },
      lineRevisions: {
        earlierLineJumps,
        maxLineReached
      },
      pastes: {
        count: pasteEvents.length,
        totalPastedCharacters,
        largestSinglePaste
      },
      tabSwitches: {
        count: tabSwitchCount
      },
      cognitiveProfile: {
        ikiCv,
        linearityIndex,
        zeroPasteTranscriptionSignal,
        mlClassification
      }
    },
    flags
  };
}

module.exports = {
  analyze,
  DEFAULT_THRESHOLDS,
  ADVISORY_DISCLAIMER
};
