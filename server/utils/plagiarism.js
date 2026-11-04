const stringSimilarity = require('string-similarity');

// Curated reference database of standard canonical algorithmic solutions
const STANDARD_REFERENCE_SOLUTIONS = [
  {
    name: 'LeetCode #1: Two Sum (Hash Map Optimal)',
    language: 'python',
    code: `def two_sum(nums, target):
    hashmap = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hashmap:
            return [hashmap[complement], i]
        hashmap[num] = i
    return []`
  },
  {
    name: 'LeetCode #206: Reverse Linked List (Iterative)',
    language: 'python',
    code: `def reverseList(head):
    prev = None
    curr = head
    while curr:
        next_temp = curr.next
        curr.next = prev
        prev = curr
        curr = next_temp
    return prev`
  },
  {
    name: 'LeetCode #704: Binary Search',
    language: 'python',
    code: `def search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`
  },
  {
    name: 'LeetCode #20: Valid Parentheses (Stack)',
    language: 'python',
    code: `def isValid(s: str) -> bool:
    stack = []
    mapping = {")": "(", "}": "{", "]": "["}
    for char in s:
        if char in mapping:
            top_element = stack.pop() if stack else '#'
            if mapping[char] != top_element:
                return False
        else:
            stack.append(char)
    return not stack`
  },
  {
    name: 'LeetCode #146: LRU Cache (Ordered Dict / Doubly Linked List)',
    language: 'python',
    code: `class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}
    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        val = self.cache.pop(key)
        self.cache[key] = val
        return val
    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.pop(key)
        elif len(self.cache) >= self.capacity:
            oldest = next(iter(self.cache))
            del self.cache[oldest]
        self.cache[key] = value`
  }
];

/**
 * Normalizes code for structural comparison:
 * - strips line comments & block comments
 * - trims and collapses consecutive whitespace
 */
function normalizeCode(code) {
  if (!code || typeof code !== 'string') return '';
  return code
    .replace(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*$/gm, '') // C-style comments
    .replace(/#.*$/gm, '')                             // Python comments
    .replace(/\s+/g, ' ')                              // Collapse whitespace
    .trim();
}

/**
 * Tokenize code into 3-line chunks / windows to detect block-level plagiarism
 */
function getCodeWindows(code, windowSize = 3) {
  const lines = code.split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.startsWith('#') && !l.startsWith('//'));
  
  const windows = [];
  for (let i = 0; i <= lines.length - windowSize; i++) {
    const chunk = lines.slice(i, i + windowSize).join('\n');
    windows.push({ startLine: i + 1, endLine: i + windowSize, text: chunk });
  }
  return { lines, windows };
}

/**
 * Legacy compatibility helper
 */
function calculateSimilarityScore(code) {
  if (!code || code.trim() === '') return 0;
  const normalizedCandidate = normalizeCode(code);
  const normalizedRefs = STANDARD_REFERENCE_SOLUTIONS.map(r => normalizeCode(r.code));
  const matches = stringSimilarity.findBestMatch(normalizedCandidate, normalizedRefs);
  return Math.round(matches.bestMatch.rating * 100);
}

/**
 * Advanced plagiarism detector that compares candidate submission against:
 * 1) Canonical standard references
 * 2) Question bank solutions (from Question collection)
 * 3) Historical candidate session submissions (from Report collection)
 */
async function detectPlagiarism({ code, sessionId, QuestionModel, ReportModel }) {
  if (!code || code.trim() === '') {
    return {
      overallSimilarity: 0,
      riskLevel: 'low',
      sourcesChecked: 0,
      flaggedSections: []
    };
  }

  const sources = [];

  // 1. Add standard reference solutions
  for (const ref of STANDARD_REFERENCE_SOLUTIONS) {
    sources.push({
      id: ref.name,
      name: ref.name,
      type: 'standard_reference',
      code: ref.code
    });
  }

  // 2. Add question bank solutions if QuestionModel provided
  if (QuestionModel) {
    try {
      const questions = await QuestionModel.find({}).limit(20).lean();
      for (const q of questions) {
        if (q.starterCode && q.starterCode.trim().length > 30) {
          sources.push({
            id: `qb-${q._id}`,
            name: `Question Bank: "${q.title}" Starter/Model`,
            type: 'question_bank',
            code: q.starterCode
          });
        }
      }
    } catch (err) {
      console.warn('Could not query QuestionModel for plagiarism check:', err.message);
    }
  }

  // 3. Add other sessions' past submissions if ReportModel provided
  if (ReportModel) {
    try {
      const otherReports = await ReportModel.find({
        sessionId: { $ne: sessionId },
        'data.codeSubmitted': { $exists: true, $ne: '' }
      }).limit(25).lean();

      for (const r of otherReports) {
        if (r.data?.codeSubmitted && r.data.codeSubmitted.length > 40) {
          sources.push({
            id: `session-${r.sessionId}`,
            name: `Past Session Submission #${String(r.sessionId).slice(-6)}`,
            type: 'cross_session',
            code: r.data.codeSubmitted
          });
        }
      }
    } catch (err) {
      console.warn('Could not query ReportModel for plagiarism check:', err.message);
    }
  }

  const normalizedCandidate = normalizeCode(code);
  const { windows: candidateWindows } = getCodeWindows(code, 3);
  const flaggedSections = [];
  let maxScore = 0;

  for (const src of sources) {
    const normalizedSource = normalizeCode(src.code);
    if (!normalizedSource) continue;

    // Full similarity score
    const sim = stringSimilarity.compareTwoStrings(normalizedCandidate, normalizedSource);
    const simPercent = Math.round(sim * 100);
    if (simPercent > maxScore) {
      maxScore = simPercent;
    }

    // Window / chunk matching to identify flagged sections with line numbers
    const { windows: sourceWindows } = getCodeWindows(src.code, 3);
    for (const cWin of candidateWindows) {
      for (const sWin of sourceWindows) {
        const chunkSim = stringSimilarity.compareTwoStrings(normalizeCode(cWin.text), normalizeCode(sWin.text));
        if (chunkSim >= 0.82) {
          const alreadyFlagged = flaggedSections.some(
            f => f.candidateLines === `Lines ${cWin.startLine}-${cWin.endLine}` && f.source === src.name
          );
          if (!alreadyFlagged && flaggedSections.length < 5) {
            flaggedSections.push({
              source: src.name,
              sourceType: src.type,
              similarity: Math.round(chunkSim * 100),
              candidateLines: `Lines ${cWin.startLine}-${cWin.endLine}`,
              matchedSnippet: sWin.text.slice(0, 150),
              explanation: `High structural equivalence (${Math.round(chunkSim * 100)}%) detected against ${src.name}.`
            });
          }
        }
      }
    }
  }

  // Determine risk level based on empirical thresholds
  let riskLevel = 'low';
  if (maxScore >= 75 || flaggedSections.some(f => f.similarity >= 90)) {
    riskLevel = 'high';
  } else if (maxScore >= 40 || flaggedSections.length > 0) {
    riskLevel = 'moderate';
  }

  return {
    overallSimilarity: maxScore,
    riskLevel,
    sourcesChecked: sources.length,
    flaggedSections
  };
}

module.exports = {
  calculateSimilarityScore,
  detectPlagiarism,
  STANDARD_REFERENCE_SOLUTIONS
};
