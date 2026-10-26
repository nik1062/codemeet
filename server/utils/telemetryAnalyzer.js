/**
 * CodeMeet AI - Pure Behavioral Telemetry Analyzer (Version 1)
 * 
 * Based on research:
 * - Kundu et al. (IEEE IJCB 2024): Keystroke Dynamics Against Academic Dishonesty in the Age of LLMs.
 * 
 * HARD REQUIREMENTS:
 * 1. Pure function with no side effects. Does not mutate inputs or touch room/editor/grade.
 * 2. Privacy-first: analyzes timing, categories, lengths, and lines only.
 * 3. Human-assistive signals only: wording strictly states "signal for review", never "cheating" or "AI detected".
 */

const DEFAULT_THRESHOLDS = {
  largePasteChars: 150,          // Single paste exceeding this size triggers a review signal
  unusuallyFastIkiMs: 35,        // Median inter-key interval under 35ms indicates script or automated emulation
  minKeystrokesForCadence: 40,   // Minimum keystroke samples required before evaluating cadence
  excessiveTabSwitches: 5,       // Window unfocus count triggering review signal
  burstLengthMax: 120,           // Burst of unbroken typing exceeding 120 keys without any pause
  lowCorrectionRatio: 0.015,     // Under 1.5% backspace ratio across significant typing (>80 keys)
  minKeysForCorrectionCheck: 80
};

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
 * @returns {Object} { analyzerVersion: 1, metrics, flags }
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

  // 6. Generate Rule-Based Flags with Plain-Language Quantified Reasons
  const flags = [];

  // Rule A: Large single paste
  if (largestSinglePaste >= thresholds.largePasteChars) {
    const timeStr = formatTime(largestPasteTimestamp);
    flags.push({
      id: 'SIGNAL_LARGE_PASTE',
      severity: 'warning',
      timestamp: largestPasteTimestamp,
      reason: `Signal for review: ${largestSinglePaste} characters inserted in one paste at ${timeStr} (threshold: >${thresholds.largePasteChars} characters).`
    });
  }

  // Rule B: Unusually fast or uniform typing cadence across substantial input
  if (totalKeyCount >= thresholds.minKeystrokesForCadence && medianIki > 0 && medianIki < thresholds.unusuallyFastIkiMs) {
    flags.push({
      id: 'SIGNAL_RAPID_CADENCE',
      severity: 'warning',
      reason: `Signal for review: Typing cadence is unusually rapid with median IKI of ${medianIki}ms across ${totalKeyCount} keystrokes (threshold: <${thresholds.unusuallyFastIkiMs}ms).`
    });
  }

  // Rule C: High burst length without organic pauses
  if (maxBurstLength >= thresholds.burstLengthMax) {
    flags.push({
      id: 'SIGNAL_SUSTAINED_BURST',
      severity: 'info',
      reason: `Signal for review: Sustained continuous typing burst of ${maxBurstLength} keystrokes observed without pausing (threshold: >${thresholds.burstLengthMax} keys).`
    });
  }

  // Rule D: Near-zero correction ratio on substantial code entry
  if (totalKeyCount >= thresholds.minKeysForCorrectionCheck && backspaceRatio < thresholds.lowCorrectionRatio) {
    flags.push({
      id: 'SIGNAL_LOW_CORRECTIONS',
      severity: 'info',
      reason: `Signal for review: Minimal revision activity with backspace ratio of ${(backspaceRatio * 100).toFixed(1)}% across ${totalKeyCount} keystrokes.`
    });
  }

  // Rule E: Frequent tab / window unfocus
  if (tabSwitchCount >= thresholds.excessiveTabSwitches) {
    flags.push({
      id: 'SIGNAL_TAB_SWITCHES',
      severity: 'info',
      reason: `Signal for review: ${tabSwitchCount} tab or window switch events detected during the session (threshold: >=${thresholds.excessiveTabSwitches}).`
    });
  }

  // Rule F: Large paste followed by virtually no subsequent edits
  if (largestSinglePaste >= thresholds.largePasteChars && earlierLineJumps === 0 && backspaceCount < 3) {
    flags.push({
      id: 'SIGNAL_UNMODIFIED_INSERTION',
      severity: 'warning',
      reason: `Signal for review: Large code insertion of ${largestSinglePaste} characters with near-zero subsequent revisions (0 line jumps, ${backspaceCount} backspaces).`
    });
  }

  return {
    analyzerVersion: 1,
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
      }
    },
    flags
  };
}

module.exports = {
  analyze,
  DEFAULT_THRESHOLDS
};
