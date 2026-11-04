const express = require('express');
const { z } = require('zod');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/authMiddleware');
const {
  createOrganization,
  getUserOrganizations,
  getOrganizationById,
  inviteMember,
  updateMemberRole,
  removeMember,
  getOrgSessions,
  getOrgQuestions
} = require('../services/orgService');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

const orgLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, error: 'Too many organization operations, please try again later.' }
});

router.use(orgLimiter);

// Zod validation schemas
const createOrgSchema = z.object({
  name: z.string().min(2, 'Organization name must be at least 2 characters').max(80),
  description: z.string().max(250).optional()
});

const inviteMemberSchema = z.object({
  email: z.string().email('Valid email address is required'),
  role: z.enum(['admin', 'interviewer', 'candidate', 'viewer']).default('interviewer')
});

const updateRoleSchema = z.object({
  role: z.enum(['admin', 'interviewer', 'candidate', 'viewer'])
});

// GET /api/organizations/my - Get user's organizations
router.get('/my', protect, async (req, res) => {
  try {
    const orgs = await getUserOrganizations(req.user._id);
    return successResponse(res, orgs);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// POST /api/organizations - Create a new organization
router.post('/', protect, async (req, res) => {
  try {
    const validated = createOrgSchema.parse(req.body);
    const org = await createOrganization(validated, req.user._id);
    return successResponse(res, org, {}, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(res, error.errors[0]?.message || 'Validation error', 400);
    }
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// GET /api/organizations/:id - Get organization details & stats
router.get('/:id', protect, async (req, res) => {
  try {
    const org = await getOrganizationById(req.params.id, req.user._id);
    return successResponse(res, org);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 404);
  }
});

// POST /api/organizations/:id/invite - Invite a member by email
router.post('/:id/invite', protect, async (req, res) => {
  try {
    const validated = inviteMemberSchema.parse(req.body);
    const updatedOrg = await inviteMember(req.params.id, validated, req.user);
    return successResponse(res, updatedOrg);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(res, error.errors[0]?.message || 'Validation error', 400);
    }
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// PUT /api/organizations/:id/members/:memberId - Update member role
router.put('/:id/members/:memberId', protect, async (req, res) => {
  try {
    const validated = updateRoleSchema.parse(req.body);
    const updatedOrg = await updateMemberRole(req.params.id, req.params.memberId, validated, req.user._id);
    return successResponse(res, updatedOrg);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse(res, error.errors[0]?.message || 'Validation error', 400);
    }
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// DELETE /api/organizations/:id/members/:memberId - Remove member
router.delete('/:id/members/:memberId', protect, async (req, res) => {
  try {
    const updatedOrg = await removeMember(req.params.id, req.params.memberId, req.user._id);
    return successResponse(res, updatedOrg);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// GET /api/organizations/:id/sessions - List org-scoped sessions
router.get('/:id/sessions', protect, async (req, res) => {
  try {
    const sessions = await getOrgSessions(req.params.id);
    return successResponse(res, sessions);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// GET /api/organizations/:id/questions - List org-scoped question bank
router.get('/:id/questions', protect, async (req, res) => {
  try {
    const questions = await getOrgQuestions(req.params.id);
    return successResponse(res, questions);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

module.exports = router;
