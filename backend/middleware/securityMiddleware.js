const crypto = require('crypto');
const mongoose = require('mongoose');
const { rateLimit } = require('express-rate-limit');
const { isDbConnected } = require('../config/db');
const { logSecurityEvent } = require('../utils/securityLogger');

const ALLOWED_ORIGINS = () => [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 250,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent('RATE_LIMIT_GLOBAL', { ip: req.ip, path: req.originalUrl });
    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP. Please slow down and try again shortly.',
    });
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent('RATE_LIMIT_AUTH', { ip: req.ip, path: req.originalUrl });
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Please wait 15 minutes before trying again.',
    });
  },
});

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent('RATE_LIMIT_ORDER', { ip: req.ip, path: req.originalUrl });
    res.status(429).json({
      success: false,
      message: 'Too many order submissions detected. Please wait a few minutes.',
    });
  },
});

// Recursively strips MongoDB operators ($ / .), prototype pollution keys, and unsafe HTML/XSS payloads
const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return value
      .replace(/\0/g, '')
      .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
      .replace(/on\w+\s*=\s*(['"]).*?\1/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/vbscript:/gi, '')
      .replace(/data:\s*text\/html/gi, '')
      .trim();
  }
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (value && typeof value === 'object') {
    const clean = {};
    for (const key of Object.keys(value)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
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

// Origin/Referer CSRF check for cookie-authenticated browser state-changing requests
const csrfProtection = (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();

  const hasAuthCookie = Boolean(req.cookies?.airvault_token);
  const hasBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
  if (!hasAuthCookie || hasBearer) return next();

  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const allowlist = ALLOWED_ORIGINS();

  const originOk = origin && allowlist.includes(origin);
  let refererOk = false;
  if (referer) {
    try {
      refererOk = allowlist.includes(new URL(referer).origin);
    } catch {
      refererOk = false;
    }
  }

  if (!originOk && !refererOk) {
    logSecurityEvent('CSRF_BLOCKED', {
      ip: req.ip,
      path: req.originalUrl,
      origin: origin || null,
      referer: referer || null,
    });
    return res.status(403).json({
      success: false,
      message: 'CSRF validation failed: untrusted request origin.',
    });
  }

  next();
};

// Enforces HTTPS in production (respects reverse-proxy X-Forwarded-Proto)
const enforceHttps = (req, res, next) => {
  if (process.env.NODE_ENV !== 'production') return next();
  const proto = req.headers['x-forwarded-proto'];
  if (req.secure || proto === 'https') return next();
  return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
};

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const val = req.params[paramName];
  if (!mongoose.isValidObjectId(val)) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${paramName} identifier.`,
    });
  }
  next();
};

const recentRequestMap = new Map();

const preventDuplicateRequest = (windowMs = 4000) => (req, res, next) => {
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next();

  const now = Date.now();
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
    logSecurityEvent('DUPLICATE_REQUEST_BLOCKED', { ip: req.ip, path: req.originalUrl });
    return res.status(429).json({
      success: false,
      message: 'Duplicate request detected. Please wait a moment before submitting again.',
    });
  }

  recentRequestMap.set(hash, now + windowMs);
  next();
};

const requireDatabase = (req, res, next) => {
  if (!isDbConnected()) {
    return res.status(503).json({
      success: false,
      message:
        'Database is currently connecting or offline. Please start local MongoDB (port 27017) and retry.',
    });
  }
  next();
};

module.exports = {
  ALLOWED_ORIGINS,
  globalLimiter,
  authLimiter,
  orderLimiter,
  requestSanitizer,
  csrfProtection,
  enforceHttps,
  validateObjectId,
  preventDuplicateRequest,
  requireDatabase,
};
