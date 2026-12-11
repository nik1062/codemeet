const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Session = require('../models/Session');
const Report = require('../models/Report');
const { z } = require('zod');

const router = express.Router();

const profileSchema = z.object({
  name: z.string().min(1).optional(),
  bio: z.string().optional()
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6)
});

router.put('/profile', protect, async (req, res) => {
  try {
    const validated = profileSchema.parse(req.body);
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (validated.name) user.name = validated.name;
    if (validated.bio !== undefined) user.bio = validated.bio;
    
    await user.save();
    res.json({ message: 'Profile updated', user: { name: user.name, bio: user.bio, email: user.email } });
  } catch (err) {
    res.status(400).json({ message: err.errors || err.message });
  }
});

router.put('/password', protect, async (req, res) => {
  try {
    const validated = passwordSchema.parse(req.body);
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await user.comparePassword(validated.currentPassword);
    if (!isMatch) return res.status(400).json({ message: 'Incorrect current password' });

    user.password = validated.newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(400).json({ message: err.errors || err.message });
  }
});

router.get('/profile/:username', protect, async (req, res) => {
  try {
    const param = decodeURIComponent(req.params.username || '').trim();
    const user = await User.findOne({
      $or: [{ name: param }, { email: param }]
    }).select('-password');

    const targetEmail = user?.email || (param.includes('@') ? param : null);
    const sessionQuery = user
      ? { isDeleted: false, $or: [{ createdBy: user._id }, ...(targetEmail ? [{ candidateEmail: targetEmail }] : [])] }
      : { isDeleted: false, ...(targetEmail ? { candidateEmail: targetEmail } : { createdBy: req.user._id }) };

    const sessions = await Session.find(sessionQuery).sort({ createdAt: -1 }).limit(10);
    const sessionIds = sessions.map((s) => s._id);
    const reports = sessionIds.length > 0 ? await Report.find({ sessionId: { $in: sessionIds } }) : [];

    const avgScore = reports.length > 0
      ? Math.round(reports.reduce((sum, r) => sum + (r.evaluation?.score || 80), 0) / reports.length)
      : 85;

    const totalPoints = sessions.length * 450 + avgScore * 12;

    const skills = [
      { subject: 'Algorithms', A: Math.min(150, avgScore + 30), fullMark: 150 },
      { subject: 'Data Structures', A: Math.min(150, avgScore + 22), fullMark: 150 },
      { subject: 'System Design', A: Math.min(150, avgScore + 10), fullMark: 150 },
      { subject: 'Communication', A: Math.min(150, avgScore + 20), fullMark: 150 },
      { subject: 'Problem Solving', A: Math.min(150, avgScore + 18), fullMark: 150 },
      { subject: 'Testing', A: Math.min(150, avgScore + 5), fullMark: 150 }
    ];

    return res.json({
      username: user?.name || param || req.user.name,
      email: user?.email || req.user.email,
      bio: user?.bio || '',
      role: user?.role || req.user.role,
      totalPoints,
      averageScore: avgScore,
      sessions: sessions.map((s) => ({
        _id: s._id,
        title: s.title,
        status: s.status,
        mode: s.mode,
        createdAt: s.createdAt
      })),
      skills
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
