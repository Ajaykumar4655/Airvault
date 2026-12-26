const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const protect = async (req, res, next) => {
  let token = null;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.airvault_token) {
    token = req.cookies.airvault_token;
  }

  if (!token) {
    return next(new ApiError(401, 'Authentication required. Please sign in.'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'airvault_dev_secret');
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(new ApiError(401, 'User account no longer exists.'));
    req.user = user;
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired session token.'));
  }
};

const optionalAuth = async (req, res, next) => {
  let token = null;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.airvault_token) {
    token = req.cookies.airvault_token;
  }
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'airvault_dev_secret');
    req.user = await User.findById(decoded.id).select('-password');
  } catch {
    // ignore invalid optional token
  }
  next();
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Insufficient permissions for this action.'));
  }
  next();
};

module.exports = { protect, optionalAuth, authorize };
