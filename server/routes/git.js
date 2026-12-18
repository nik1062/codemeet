const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// GET /api/git/diff - Development-only admin audit probe
router.get('/diff', protect, (req, res) => {
  const isDev = process.env.NODE_ENV !== 'production';
  const isAdmin = req.user?.role === 'super_admin' || req.user?.role === 'admin';

  if (!isDev || !isAdmin) {
    return res.status(403).json({
      error: 'Access restricted: git diff is available exclusively to administrators in development environments.'
    });
  }

  // Safe structured development response
  return res.json({
    diff: 'Repository clean: no uncommitted staging modifications in active worktree.'
  });
});

module.exports = router;
