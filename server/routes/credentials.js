const express = require('express');
const crypto = require('crypto');
const { z } = require('zod');
const { protect } = require('../middleware/authMiddleware');
const { getDb } = require('../config/firebase');
const { sanitizeText } = require('../utils/sanitize');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();
const memoryCredentials = new Map();

function getSigningSecret() {
  return process.env.CREDENTIAL_SECRET || process.env.JWT_SECRET || 'codemeet-unit-test-signing-key-32chars';
}

function computeCredentialSignature(payload) {
  const canonical = JSON.stringify({
    credentialId: payload.credentialId,
    sessionId: payload.sessionId,
    candidateName: payload.candidateName,
    title: payload.title,
    score: payload.score,
    complexity: payload.complexity,
    riskLevel: payload.riskLevel,
    issuedAt: payload.issuedAt
  });
  return crypto.createHmac('sha256', getSigningSecret()).update(canonical).digest('hex');
}

function verifyCredentialSignature(record) {
  if (!record || !record.signature) return false;
  const expected = computeCredentialSignature(record);
  const a = Buffer.from(record.signature, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Seed deterministic demo credential so /verify/demo-pass-2026 works out of the box
function getDemoCredential() {
  const base = {
    credentialId: 'demo-pass-2026',
    sessionId: 'demo',
    candidateName: 'Alex Johnson',
    title: 'Two Sum Optimization — SDE-2 Assessment',
    score: 91,
    complexity: 'Time: O(N) · Space: O(N)',
    riskLevel: 'low',
    organicVerified: true,
    issuedAt: '2026-12-18T10:30:00.000Z'
  };
  return { ...base, signature: computeCredentialSignature(base) };
}

const issueSchema = z.object({
  sessionId: z.string().min(1).max(128),
  candidateName: z.string().min(1).max(120).transform(sanitizeText),
  title: z.string().min(1).max(200).transform(sanitizeText),
  score: z.number().min(0).max(100),
  complexity: z.string().max(120).optional().default('Time: O(N) · Space: O(N)').transform(sanitizeText),
  riskLevel: z.enum(['low', 'moderate', 'high']).optional().default('low')
});

async function issueSignedCredential(data) {
  const credentialId = `cred_${crypto.randomBytes(6).toString('hex')}`;
  const payload = {
    credentialId,
    sessionId: data.sessionId,
    candidateName: data.candidateName,
    title: data.title,
    score: Number(data.score),
    complexity: data.complexity || 'Time: O(N) · Space: O(N)',
    riskLevel: data.riskLevel || 'low',
    organicVerified: (data.riskLevel || 'low') === 'low',
    issuedAt: new Date().toISOString()
  };
  const record = {
    ...payload,
    signature: computeCredentialSignature(payload)
  };
  memoryCredentials.set(credentialId, record);
  try {
    const db = getDb();
    await db.collection('credentials').doc(credentialId).set(record);
  } catch {
    // In-memory store already updated
  }
  return record;
}

// POST /api/credentials/issue (protected)
router.post('/issue', protect, async (req, res) => {
  try {
    const parsed = issueSchema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid credential payload', 400);
    }
    const record = await issueSignedCredential(parsed.data);
    return successResponse(res, record, {}, 201);
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

// GET /api/credentials/:id (public verification endpoint)
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    let record = id === 'demo-pass-2026' ? getDemoCredential() : memoryCredentials.get(id) || null;
    if (!record) {
      try {
        const db = getDb();
        const snap = await db.collection('credentials').doc(id).get();
        if (snap.exists) {
          record = snap.data();
        }
      } catch {
        // ignore
      }
    }
    if (!record) {
      return errorResponse(res, 'Credential not found', 404);
    }
    const isAuthentic = verifyCredentialSignature(record);
    return successResponse(res, {
      ...record,
      verified: isAuthentic,
      tampered: !isAuthentic
    });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
});

module.exports = router;
module.exports.computeCredentialSignature = computeCredentialSignature;
module.exports.verifyCredentialSignature = verifyCredentialSignature;
module.exports.issueSignedCredential = issueSignedCredential;
