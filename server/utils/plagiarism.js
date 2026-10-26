const stringSimilarity = require('string-similarity');

// A small reference set of common LeetCode patterns/solutions
const referenceSolutions = [
  // Two Sum
  `def two_sum(nums, target):
    hashmap = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hashmap:
            return [hashmap[complement], i]
        hashmap[num] = i
    return []`,
  // Reverse Linked List
  `def reverseList(head):
    prev = None
    curr = head
    while curr:
        next_temp = curr.next
        curr.next = prev
        prev = curr
        curr = next_temp
    return prev`,
  // Binary Search
  `def search(nums, target):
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
];

/**
 * Computes a lightweight similarity score (0 to 100) against reference solutions.
 * @param {string} code - The candidate's submitted code.
 * @returns {number} - The highest similarity percentage.
 */
function calculateSimilarityScore(code) {
  if (!code || code.trim() === '') return 0;
  
  // Normalize code: remove extra whitespace and comments to get structural similarity
  const normalizedCode = code.replace(/#.*$/gm, '').replace(/\s+/g, ' ').trim();
  
  const normalizedRefs = referenceSolutions.map(ref => 
    ref.replace(/#.*$/gm, '').replace(/\s+/g, ' ').trim()
  );

  const matches = stringSimilarity.findBestMatch(normalizedCode, normalizedRefs);
  return Math.round(matches.bestMatch.rating * 100);
}

module.exports = { calculateSimilarityScore };
