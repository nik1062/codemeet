const express = require('express');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const { registerUser, loginUser, refreshAuthToken, exchangeFirebaseToken } = require('../services/authService');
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

// Forgot Password — dispatch short-lived signed reset token
router.post('/forgot-password', async (req, res) => {
  try {
    const schema = z.object({ email: z.string().trim().email('Invalid email address') });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid email', 400);
    }

    const user = await User.findOne({ email: parsed.data.email.toLowerCase() });
    if (user) {
      const resetToken = jwt.sign(
        { id: user._id.toString(), purpose: 'password_reset' },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );
      const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
      const resetUrl = `${clientOrigin}/reset-password?token=${encodeURIComponent(resetToken)}`;
      await sendEmail({
        to: user.email,
        subject: 'CodeMeet AI — Reset Your Password',
        html: `<p>Click below to reset your password (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`
      });
    }

    return successResponse(res, {
      message: 'If an account with that email exists, a password reset link has been dispatched.'
    });
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
});

// Reset Password — verify token and update password
router.post('/reset-password', async (req, res) => {
  try {
    const schema = z.object({
      token: z.string().min(1, 'Reset token is required'),
      newPassword: z.string().min(6, 'Password must be at least 6 characters long')
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid payload', 400);
    }

    const decoded = jwt.verify(parsed.data.token, process.env.JWT_SECRET);
    if (!decoded || decoded.purpose !== 'password_reset' || !decoded.id) {
      return errorResponse(res, 'Invalid or expired reset token', 400);
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    user.password = parsed.data.newPassword;
    await user.save();
    return successResponse(res, { message: 'Password has been reset successfully.' });
  } catch (error) {
    return errorResponse(res, 'Invalid or expired reset token', 400);
  }
});

// Firebase / OAuth Session Exchange (Google, GitHub, Microsoft, Firebase Auth)
router.post('/firebase-session', async (req, res) => {
  try {
    const schema = z.object({
      idToken: z.string().min(1, 'Firebase ID token is required'),
      role: z.enum(['candidate', 'interviewer']).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return errorResponse(res, parsed.error.issues?.[0]?.message || 'Invalid payload', 400);
    }

    const result = await exchangeFirebaseToken(parsed.data);
    return successResponse(res, result, {}, 200);
  } catch (error) {
    return errorResponse(res, error.message || 'Firebase authentication failed', error.statusCode || 401);
  }
});

module.exports = router;
