const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { getJwtSecret } = require('../config/validateEnv');
const { logSecurityEvent } = require('../utils/securityLogger');

const extractToken = (req) => {
  if (req.headers.authorization?.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  return req.cookies?.airvault_token || null;
};

const protect = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next(new ApiError(401, 'Authentication required. Please sign in.'));
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(new ApiError(401, 'User account no longer exists.'));
    req.user = user;
    next();
  } catch {
    logSecurityEvent('AUTH_INVALID_TOKEN', { ip: req.ip, path: req.originalUrl });
    next(new ApiError(401, 'Invalid or expired session token.'));
  }
};

const optionalAuth = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    req.user = await User.findById(decoded.id).select('-password');
  } catch {
    // ignore invalid optional token
  }
  next();
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    logSecurityEvent('AUTHZ_DENIED', {
      ip: req.ip,
      userId: req.user?._id?.toString() || null,
      role: req.user?.role || null,
      path: req.originalUrl,
    });
    return next(new ApiError(403, 'Insufficient permissions for this action.'));
  }
  next();
};

module.exports = { protect, optionalAuth, authorize };
