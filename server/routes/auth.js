const express = require('express');
const { z } = require('zod');
const { registerUser, loginUser, refreshAuthToken } = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  role: z.enum(['interviewer', 'candidate', 'super_admin']).optional(),
  adminInviteToken: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

// Register
router.post('/register', async (req, res) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const result = await registerUser(validatedData);
    return successResponse(res, result, {}, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues || error.errors || [];
      return errorResponse(res, issues[0]?.message || 'Validation error', 400);
    }
    return errorResponse(res, error.message, error.statusCode || 500);
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const result = await loginUser(validatedData);
    return successResponse(res, result, {}, 200);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues || error.errors || [];
      return errorResponse(res, issues[0]?.message || 'Validation error', 400);
    }
    return errorResponse(res, error.message, error.statusCode || 401);
  }
});

// Refresh Token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const tokens = await refreshAuthToken(refreshToken);
    return successResponse(res, tokens, {}, 200);
  } catch (error) {
    return errorResponse(res, error.message, error.statusCode || 401);
  }
});

module.exports = router;
