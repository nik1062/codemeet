const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

const registerUser = async ({ name, email, password, role, adminInviteToken }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error('User already exists');
    error.statusCode = 400;
    throw error;
  }

  // Determine role: accept requested role ONLY if valid admin invite token is provided
  let assignedRole = 'candidate';
  const expectedAdminSecret = process.env.ADMIN_INVITE_TOKEN || process.env.ADMIN_SECRET;
  if (role && expectedAdminSecret && adminInviteToken === expectedAdminSecret) {
    if (['interviewer', 'candidate', 'super_admin'].includes(role)) {
      assignedRole = role;
    }
  }

  const user = await User.create({ name, email, password, role: assignedRole });
  const tokens = generateTokens(user._id);

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    ...tokens
  };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const tokens = generateTokens(user._id);

  return {
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    ...tokens
  };
};

const refreshAuthToken = async (refreshToken) => {
  if (!refreshToken) {
    const error = new Error('No refresh token provided');
    error.statusCode = 401;
    throw error;
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const tokens = generateTokens(decoded.id);
    return tokens;
  } catch (err) {
    const error = new Error('Invalid or expired refresh token');
    error.statusCode = 401;
    throw error;
  }
};

module.exports = {
  generateTokens,
  registerUser,
  loginUser,
  refreshAuthToken
};
