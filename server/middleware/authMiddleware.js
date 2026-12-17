const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getAuth } = require('../config/firebase');

const protect = async (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    const parts = req.headers.authorization.split(' ');
    if (parts.length === 2 && parts[1]) {
      token = parts[1].trim();
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  // 1. Try Firebase ID token verification (Option B primary flow)
  try {
    const decodedFirebase = await getAuth().verifyIdToken(token);
    if (decodedFirebase && decodedFirebase.uid) {
      let user = await User.findOne({ firebaseUid: decodedFirebase.uid }).select('-password');
      if (!user && decodedFirebase.email) {
        user = await User.findOne({ email: decodedFirebase.email }).select('-password');
        if (user) {
          await User.findByIdAndUpdate(user._id, {
            firebaseUid: decodedFirebase.uid,
            authProvider: decodedFirebase.firebase?.sign_in_provider || user.authProvider || 'password'
          });
        }
      }
      if (!user) {
        user = await User.create({
          _id: decodedFirebase.uid,
          firebaseUid: decodedFirebase.uid,
          name: decodedFirebase.name || decodedFirebase.email?.split('@')[0] || 'User',
          email: decodedFirebase.email || `${decodedFirebase.uid}@firebase.local`,
          role: 'candidate',
          authProvider: decodedFirebase.firebase?.sign_in_provider || 'password'
        });
      }
      req.user = user;
      return next();
    }
  } catch {
    // Fall through to legacy/internal JWT check if token is not a Firebase ID token
  }

  // 2. Fallback: verify internal JWT (used by existing tests / refresh-token sessions)
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      return res.status(500).json({ message: 'Server configuration error: invalid JWT secret' });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };
