const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const User = require('../models/User');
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

module.exports = router;
