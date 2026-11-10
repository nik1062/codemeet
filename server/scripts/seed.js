/**
 * CodeMeet AI — Comprehensive Database Seed Script
 * 
 * Fills sample users, organizations, questions, sessions, and reports,
 * including a realistic clean human interview and a flagged cheating demonstration
 * with explainable behavioral telemetry reasons and plagiarism audit data.
 * 
 * Usage: npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Organization = require('../models/Organization');
const Question = require('../models/Question');
const Session = require('../models/Session');
const Report = require('../models/Report');
const TelemetryEvent = require('../models/TelemetryEvent');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codemeet_ai';

async function seedDatabase() {
  console.log('🌱 [CodeMeet AI Seed]: Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to database at ${MONGO_URI}`);

  try {
    // 1. Clear existing seed collections (preserving schema indexes)
    console.log('Cleaning existing records...');
    await User.deleteMany({ email: { $in: ['interviewer@codemeet.ai', 'candidate@codemeet.ai', 'jordan@codemeet.ai', 'admin@codemeet.ai'] } });
    await Organization.deleteMany({ name: 'Meta Infrastructure Engineering' });
    await Question.deleteMany({ title: { $in: ['Two Sum Optimization', 'LRU Cache System Design', 'Merge K Sorted Linked Lists'] } });
    await Session.deleteMany({ title: { $regex: /Assessment|Round|Evaluation/i } });
    await Report.deleteMany({});
    await TelemetryEvent.deleteMany({});

    // 2. Create Seed Users
    console.log('Creating users...');
    const interviewer = await User.create({
      name: 'Sarah Miller (Lead Interviewer)',
      email: 'interviewer@codemeet.ai',
      password: 'Password123!',
      role: 'interviewer',
      bio: 'Staff Infrastructure Engineer and Assessment Lead at CodeMeet AI.'
    });

    const candidateClean = await User.create({
      name: 'Alex Johnson (Candidate)',
      email: 'candidate@codemeet.ai',
      password: 'Password123!',
      role: 'candidate',
      bio: 'Software engineer specializing in distributed systems and React frontend engineering.'
    });

    const candidateCheating = await User.create({
      name: 'Jordan Taylor (Suspected Cheating Demo)',
      email: 'jordan@codemeet.ai',
      password: 'Password123!',
      role: 'candidate',
      bio: 'Demonstration account configured with telemetry anomalies and paste burst signals.'
    });

    const admin = await User.create({
      name: 'Platform Administrator',
      email: 'admin@codemeet.ai',
      password: 'Password123!',
      role: 'super_admin',
      bio: 'Organization and platform compliance administrator.'
    });

    // 3. Create Seed Organization
    console.log('Creating organization...');
    const organization = await Organization.create({
      name: 'Meta Infrastructure Engineering',
      description: 'Distributed infrastructure and low-latency systems engineering group.',
      owner: interviewer._id,
      inviteCode: 'META2026',
      members: [
        { user: interviewer._id, email: interviewer.email, role: 'admin', status: 'active' },
        { user: candidateClean._id, email: candidateClean.email, role: 'candidate', status: 'active' },
        { user: admin._id, email: admin.email, role: 'interviewer', status: 'active' }
      ]
    });

    // 4. Create Question Bank
    console.log('Creating question bank...');
    const q1 = await Question.create({
      title: 'Two Sum Optimization',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. Optimize lookup from O(N²) to O(N).',
      difficulty: 'Easy',
      starterCode: 'def two_sum(nums, target):\n    # Write your optimal O(N) solution here\n    pass\n',
      createdBy: interviewer._id,
      organization: organization._id,
      isPublic: true
    });

    const q2 = await Question.create({
      title: 'LRU Cache System Design',
      description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache with O(1) get and put operations.',
      difficulty: 'Medium',
      starterCode: 'class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n    def get(self, key: int) -> int:\n        pass\n    def put(self, key: int, value: int) -> None:\n        pass\n',
      createdBy: interviewer._id,
      organization: organization._id,
      isPublic: true
    });

    const q3 = await Question.create({
      title: 'Merge K Sorted Linked Lists',
      description: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.',
      difficulty: 'Hard',
      starterCode: 'def mergeKLists(lists):\n    # Utilize a Min-Heap / Priority Queue for O(N log K)\n    pass\n',
      createdBy: interviewer._id,
      organization: organization._id,
      isPublic: true
    });

    // 5. Create Sessions
    console.log('Creating sessions...');
    const sessionClean = await Session.create({
      title: 'Senior Frontend SDE-2 Assessment',
      description: 'Core algorithmic optimization and code quality evaluation round.',
      createdBy: interviewer._id,
      organization: organization._id,
      candidateEmail: candidateClean.email,
      status: 'completed',
      mode: 'Interview',
      language: 'python',
      question: q1._id,
      rubrics: [
        { criteria: 'Algorithm Correctness & Completeness', weight: 40 },
        { criteria: 'Code Cleanliness & Structure', weight: 30 },
        { criteria: 'Algorithmic Efficiency & Big-O', weight: 30 }
      ]
    });

    const sessionCheating = await Session.create({
      title: 'Distributed Systems Algorithmic Screen (Flagged Demo)',
      description: 'Demonstration interview session exhibiting instant paste-burst and tab switches.',
      createdBy: interviewer._id,
      organization: organization._id,
      candidateEmail: candidateCheating.email,
      status: 'completed',
      mode: 'Interview',
      language: 'python',
      question: q1._id,
      rubrics: [
        { criteria: 'Algorithm Correctness & Completeness', weight: 40 },
        { criteria: 'Code Cleanliness & Structure', weight: 30 },
        { criteria: 'Algorithmic Efficiency & Big-O', weight: 30 }
      ]
    });

    const sessionUpcoming = await Session.create({
      title: 'Upcoming Backend Round',
      description: 'Systems design and microservices architecture review.',
      createdBy: interviewer._id,
      organization: organization._id,
      candidateEmail: candidateClean.email,
      status: 'active',
      mode: 'Collaboration',
      language: 'python',
      question: q2._id,
      rubrics: [
        { criteria: 'System Architecture & Modularity', weight: 40 },
        { criteria: 'Fault Tolerance & Concurrency', weight: 30 },
        { criteria: 'Technical Communication', weight: 30 }
      ]
    });

    // 6. Seed Telemetry & Reports
    console.log('Creating telemetry and reports...');
    const baseTime = Date.now() - 3600000;

    // Report A: Clean Candidate Alex Johnson
    await Report.create({
      sessionId: sessionClean._id,
      telemetry: [],
      behaviorSignals: {
        analyzerVersion: 1,
        riskScore: 8,
        riskLevel: 'low',
        reasons: [],
        disclaimer: 'Advisory only, final decision is human.',
        metrics: {
          interKeyInterval: { medianMs: 142, p90Ms: 230, sampleSize: 180 },
          typingBursts: { meanLength: 8.4, maxLength: 24, totalBursts: 16 },
          lineBoundaryPauses: { medianMs: 1450, meanMs: 1620, count: 12 },
          backspaceCorrection: { ratio: 0.082, backspaceCount: 15, totalKeyCount: 180 },
          lineRevisions: { earlierLineJumps: 3, maxLineReached: 14 },
          pastes: { count: 0, totalPastedCharacters: 0, largestSinglePaste: 0 },
          tabSwitches: { count: 0 }
        },
        flags: []
      },
      evaluation: {
        score: 90,
        feedback: 'Candidate demonstrated exemplary problem-solving maturity. Transitioned from brute-force O(N²) quadratic nested loops to an optimal single-pass hashmap structure with linear runtime.',
        rubricBreakdown: [
          {
            criteria: 'Algorithm Correctness & Completeness',
            weight: 40,
            score: 94,
            weightedScore: 37.6,
            feedback: 'Passes all edge conditions including empty input vectors and negative targets.'
          },
          {
            criteria: 'Code Cleanliness & Structure',
            weight: 30,
            score: 88,
            weightedScore: 26.4,
            feedback: 'Follows PEP8 conventions, descriptive variable naming, and modular decomposition.'
          },
          {
            criteria: 'Algorithmic Efficiency & Big-O',
            weight: 30,
            score: 88,
            weightedScore: 26.4,
            feedback: 'Optimal single-pass O(N) runtime and linear auxiliary space allocation.'
          }
        ],
        metrics: {
          timeComplexity: 'O(N)',
          spaceComplexity: 'O(N)',
          readabilityScore: 94,
          bugsFound: 0
        }
      },
      plagiarism: {
        overallSimilarity: 12,
        riskLevel: 'low',
        sourcesChecked: 18,
        flaggedSections: []
      },
      data: {
        biometrics: {
          riskScore: 8,
          riskLevel: 'low',
          reasons: [],
          pasteEvents: '0 Paste Events',
          cadence: '142ms IKI (Organic Human Rhythm)',
          focusLosses: '0 Focus Losses',
          similarity: '12% (LOW RISK)'
        },
        codeSubmitted: `def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []\n`,
        plagiarism: { overallSimilarity: 12, riskLevel: 'low', sourcesChecked: 18, flaggedSections: [] }
      },
      notes: {
        approach: 'Candidate methodically reviewed constraints, recognized the hashmap space-time trade-off, and implemented a linear single-pass complement algorithm.',
        communication: 'Clear verbal reasoning throughout. Explained boundary conditions and Big-O trade-offs prior to typing code.'
      },
      keyTimelineMoments: [
        { time: '00:00', title: 'Session Initiated', description: 'Candidate joined room and accepted telemetry consent.', type: 'info' },
        { time: '05:15', title: 'Problem Analysis', description: 'Clarified constraints and confirmed 32-bit integer assumptions.', type: 'info' },
        { time: '14:20', title: 'Algorithmic Optimization', description: 'Transformed brute force to single-pass O(N) hash table pattern.', type: 'success' },
        { time: '28:10', title: 'Test Execution', description: 'Ran test suite in sandbox; all 3 benchmark tests passed.', type: 'success' },
        { time: '41:00', title: 'Evaluation Concluded', description: 'Session finalized and verified report compiled.', type: 'info' }
      ],
      summary: 'Candidate demonstrated strong algorithmic problem-solving ability, clear code formatting, and adherence to evaluation rubrics.'
    });

    // Raw Telemetry Events for Flagged Candidate Jordan Taylor
    const cheatingEvents = [
      { type: 'paste', timestamp: baseTime + 120000, length: 420 },
      { type: 'content_change', timestamp: baseTime + 120005, insertLength: 420, deleteLength: 0, line: 1 },
      { type: 'visibility', timestamp: baseTime + 130000, state: 'hidden' },
      { type: 'visibility', timestamp: baseTime + 135000, state: 'visible' },
      { type: 'visibility', timestamp: baseTime + 150000, state: 'hidden' },
      { type: 'visibility', timestamp: baseTime + 154000, state: 'visible' },
      { type: 'visibility', timestamp: baseTime + 180000, state: 'hidden' },
      { type: 'visibility', timestamp: baseTime + 183000, state: 'visible' },
      { type: 'visibility', timestamp: baseTime + 210000, state: 'hidden' },
      { type: 'visibility', timestamp: baseTime + 215000, state: 'visible' },
      { type: 'visibility', timestamp: baseTime + 240000, state: 'hidden' },
      { type: 'visibility', timestamp: baseTime + 244000, state: 'visible' },
      { type: 'visibility', timestamp: baseTime + 270000, state: 'hidden' },
      { type: 'visibility', timestamp: baseTime + 275000, state: 'visible' }
    ];

    await TelemetryEvent.create({
      sessionId: sessionCheating._id,
      userId: candidateCheating._id,
      eventCount: cheatingEvents.length,
      events: cheatingEvents
    });

    // Report B: Flagged Cheating Demonstration (Jordan Taylor)
    await Report.create({
      sessionId: sessionCheating._id,
      telemetry: cheatingEvents,
      behaviorSignals: {
        analyzerVersion: 1,
        riskScore: 82,
        riskLevel: 'high',
        reasons: [
          {
            type: 'large_paste_burst',
            severity: 'high',
            timestamp: baseTime + 120000,
            explanation: 'Large paste burst: 420 characters inserted in a single paste action (threshold: >150 chars).'
          },
          {
            type: 'unmodified_code_insertion',
            severity: 'warning',
            timestamp: baseTime + 120005,
            explanation: 'Unmodified insertion: 420 characters inserted with near-zero subsequent revisions (0 line jumps, 0 backspaces).'
          },
          {
            type: 'tab_focus_loss',
            severity: 'high',
            timestamp: baseTime + 130000,
            explanation: 'Repeated tab/focus loss: 6 window unfocus and tab switch events detected during active session.'
          }
        ],
        disclaimer: 'Advisory only, final decision is human.',
        metrics: {
          interKeyInterval: { medianMs: 18, p90Ms: 25, sampleSize: 45 },
          typingBursts: { meanLength: 45, maxLength: 45, totalBursts: 1 },
          lineBoundaryPauses: { medianMs: 0, meanMs: 0, count: 0 },
          backspaceCorrection: { ratio: 0, backspaceCount: 0, totalKeyCount: 45 },
          lineRevisions: { earlierLineJumps: 0, maxLineReached: 1 },
          pastes: { count: 1, totalPastedCharacters: 420, largestSinglePaste: 420 },
          tabSwitches: { count: 6 }
        },
        flags: [
          { id: 'SIGNAL_LARGE_PASTE', severity: 'warning', reason: 'Signal for review: 420 characters inserted in one paste' },
          { id: 'SIGNAL_TAB_SWITCHES', severity: 'info', reason: 'Signal for review: 6 tab or window switch events detected' }
        ]
      },
      evaluation: {
        score: 52,
        feedback: 'Working solution was submitted, but large instantaneous code insertion and high external similarity indicate secondary review is required.',
        rubricBreakdown: [
          {
            criteria: 'Algorithm Correctness & Completeness',
            weight: 40,
            score: 82,
            weightedScore: 32.8,
            feedback: 'Code passes functional tests, but implementation matches canonical repository solution verbatim.'
          },
          {
            criteria: 'Code Cleanliness & Structure',
            weight: 30,
            score: 42,
            weightedScore: 12.6,
            feedback: 'No authentic iterative refinement observed. Code appeared instantaneously.'
          },
          {
            criteria: 'Algorithmic Efficiency & Big-O',
            weight: 30,
            score: 40,
            weightedScore: 12.0,
            feedback: 'Candidate struggled to verbally justify complexity bounds when prompted by interviewer.'
          }
        ],
        metrics: {
          timeComplexity: 'O(N)',
          spaceComplexity: 'O(N)',
          readabilityScore: 68,
          bugsFound: 0
        }
      },
      plagiarism: {
        overallSimilarity: 88,
        riskLevel: 'high',
        sourcesChecked: 18,
        flaggedSections: [
          {
            source: 'LeetCode #1: Two Sum (Canonical Model Solution)',
            sourceType: 'standard_reference',
            similarity: 88,
            candidateLines: 'Lines 1-9',
            matchedSnippet: 'def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []',
            explanation: 'Identical structural token sequence and variable naming matching canonical online reference.'
          }
        ]
      },
      data: {
        biometrics: {
          riskScore: 82,
          riskLevel: 'high',
          reasons: [
            {
              type: 'large_paste_burst',
              severity: 'high',
              timestamp: baseTime + 120000,
              explanation: 'Large paste burst: 420 characters inserted in a single paste action.'
            },
            {
              type: 'tab_focus_loss',
              severity: 'high',
              timestamp: baseTime + 130000,
              explanation: 'Repeated tab/focus loss: 6 window unfocus events detected.'
            }
          ],
          pasteEvents: '1 Anomaly Event (420 chars)',
          cadence: '18ms IKI (Rapid Emulation Signal)',
          focusLosses: '6 Focus Losses Flagged',
          similarity: '88% (HIGH RISK)'
        },
        codeSubmitted: `def two_sum(nums, target):\n    hashmap = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in hashmap:\n            return [hashmap[complement], i]\n        hashmap[num] = i\n    return []\n`,
        plagiarism: {
          overallSimilarity: 88,
          riskLevel: 'high',
          sourcesChecked: 18,
          flaggedSections: [
            {
              source: 'LeetCode #1: Two Sum (Canonical Reference)',
              sourceType: 'standard_reference',
              similarity: 88,
              candidateLines: 'Lines 1-9',
              matchedSnippet: 'hashmap = {}\nfor i, num in enumerate(nums):\n    complement = target - num',
              explanation: 'Exact match with canonical reference library.'
            }
          ]
        }
      },
      notes: {
        approach: 'Candidate pasted complete solution in a single action without preliminary algorithmic exploration or verbal scratchpad decomposition.',
        communication: 'Candidate was non-responsive to interviewer questions regarding space complexity trade-offs.'
      },
      keyTimelineMoments: [
        { time: '00:00', title: 'Session Initiated', description: 'Candidate entered interview room.', type: 'info' },
        { time: '02:00', title: 'Large Paste Flagged', description: '420 characters pasted into editor buffer in one action.', type: 'warning' },
        { time: '02:15', title: 'Window Focus Loss', description: 'Multiple external browser tab switches detected.', type: 'warning' },
        { time: '08:30', title: 'Complexity Probe', description: 'Interviewer questioned space-time trade-off; candidate hesitated.', type: 'info' },
        { time: '15:00', title: 'Session Terminated', description: 'Interviewer concluded session for secondary integrity review.', type: 'warning' }
      ],
      summary: 'Candidate submitted a working algorithm, but large paste burst, 6 tab switches, and 88% plagiarism similarity indicate high secondary review risk.'
    });

    console.log('✅ [Seed Completed Successfully]:');
    console.log(`- 4 Users (interviewer@codemeet.ai, candidate@codemeet.ai, jordan@codemeet.ai, admin@codemeet.ai)`);
    console.log(`- 1 Organization (Meta Infrastructure Engineering, Invite: META2026)`);
    console.log(`- 3 Questions (Two Sum, LRU Cache, Merge K Lists)`);
    console.log(`- 3 Sessions (Clean SDE-2 Assessment, Upcoming Backend, Flagged Cheating Demo)`);
    console.log(`- 2 Reports (Clean Report #${sessionClean._id}, Flagged High-Risk Report #${sessionCheating._id})`);

  } catch (error) {
    console.error('❌ Seed failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Database connection closed.');
  }
}

seedDatabase();
