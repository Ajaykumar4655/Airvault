const crypto = require('crypto');
const { rateLimit } = require('express-rate-limit');
const { isDbConnected } = require('../config/db');

// General API rate limiter
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 250,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please slow down and try again shortly.',
  },
});

// Strict limiter for login/signup (prevents brute force & account spam)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait 15 minutes before trying again.',
  },
});

// Strict limiter for checkout / order creation
const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many order submissions detected. Please wait a few minutes.',
  },
});

// Recursively strips MongoDB operators ($ / .) and unsafe script tags
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return value
      .replace(/\0/g, '')
      .replace(/<\s*script[^>]*>.*?<\s*\/\s*script\s*>/gi, '')
      .replace(/javascript:/gi, '')
      .trim();
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.') || key === '__proto__' || key === 'constructor') {
        continue;
      }
      clean[key] = sanitizeValue(value[key]);
    }
    return clean;
  }
  return value;
};

const requestSanitizer = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
};

// Prevents identical duplicate POST/PUT/PATCH requests within a short TTL window
const recentRequestMap = new Map();

const preventDuplicateRequest = (windowMs = 4000) => (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next();

  const now = Date.now();
  // Prune expired keys periodically so memory stays bounded
  if (recentRequestMap.size > 500) {
    for (const [k, exp] of recentRequestMap.entries()) {
      if (exp < now) recentRequestMap.delete(k);
    }
  }

  const actor = req.user?._id?.toString() || req.ip || 'anon';
  const rawKey = `${actor}|${req.method}|${req.originalUrl}|${JSON.stringify(req.body || {})}`;
  const hash = crypto.createHash('sha256').update(rawKey).digest('hex');

  const expiresAt = recentRequestMap.get(hash);
  if (expiresAt && expiresAt > now) {
    return res.status(429).json({
      success: false,
      message: 'Duplicate request detected. Please wait a moment before submitting again.',
    });
  }

  recentRequestMap.set(hash, now + windowMs);
  next();
};

// Graceful 503 response instead of hanging/crashing when MongoDB is offline
const requireDatabase = (req, res, next) => {
  if (!isDbConnected()) {
    return res.status(503).json({
      success: false,
      message: 'Database is currently connecting or offline. Please start local MongoDB (port 27017) and retry.',
    });
  }
  next();
};

module.exports = {
  globalLimiter,
  authLimiter,
  orderLimiter,
  requestSanitizer,
  preventDuplicateRequest,
  requireDatabase,
};
