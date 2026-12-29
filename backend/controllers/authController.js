const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { generateToken, setAuthCookie, clearAuthCookie } = require('../utils/generateToken');
const { logSecurityEvent } = require('../utils/securityLogger');

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  phone: user.phone,
  company: user.company,
  abn: user.abn,
  arcLicence: user.arcLicence,
  dateOfBirth: user.dateOfBirth,
  acceptedGuidelines: user.acceptedGuidelines,
  role: user.role,
  isTradeApproved: user.isTradeApproved,
  isTradeRequest: user.isTradeRequest,
  defaultAddress: user.defaultAddress,
});

exports.register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      company,
      abn,
      arcLicence,
      isTradeRequest,
      dateOfBirth,
      acceptedGuidelines,
    } = req.body;

    const normalizedName = name.toLowerCase().trim();
    const normalizedEmail = email.toLowerCase().trim();

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      throw new ApiError(409, 'An account with this email already exists. Please sign in instead.');
    }

    const existingName = await User.findOne({ username: normalizedName });
    if (existingName) {
      throw new ApiError(
        409,
        `The login name "${name}" is already registered. Please choose a unique full name.`
      );
    }

    const user = await User.create({
      name: name.trim(),
      username: normalizedName,
      email: normalizedEmail,
      password,
      phone,
      company,
      abn,
      arcLicence,
      dateOfBirth: new Date(dateOfBirth),
      acceptedGuidelines: Boolean(acceptedGuidelines),
      guidelinesAcceptedAt: new Date(),
      isTradeRequest: Boolean(isTradeRequest),
      role: 'customer',
      isTradeApproved: false,
    });

    const token = generateToken(user._id, user.role);
    setAuthCookie(res, token);
    logSecurityEvent('AUTH_REGISTER', { ip: req.ip, userId: user._id.toString() });

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const rawIdentifier = (req.body.identifier || req.body.email || '').trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({
      $or: [{ email: rawIdentifier }, { username: rawIdentifier }],
    }).select('+password');

    if (!user) {
      logSecurityEvent('AUTH_LOGIN_FAIL', { ip: req.ip, reason: 'user_not_found' });
      throw new ApiError(401, 'Invalid email/name or password.');
    }

    if (user.isLocked()) {
      const minsLeft = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      logSecurityEvent('AUTH_LOGIN_LOCKED', { ip: req.ip, userId: user._id.toString() });
      throw new ApiError(
        423,
        `Account temporarily locked due to repeated failed attempts. Try again in ${minsLeft} min.`
      );
    }

    const matches = await user.matchPassword(password);
    if (!matches) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
        user.failedLoginAttempts = 0;
        logSecurityEvent('AUTH_ACCOUNT_LOCKED', { ip: req.ip, userId: user._id.toString() });
      } else {
        logSecurityEvent('AUTH_LOGIN_FAIL', { ip: req.ip, userId: user._id.toString() });
      }
      await user.save({ validateBeforeSave: false });
      throw new ApiError(401, 'Invalid email/name or password.');
    }

    if (user.failedLoginAttempts > 0 || user.lockUntil) {
      user.failedLoginAttempts = 0;
      user.lockUntil = null;
      await user.save({ validateBeforeSave: false });
    }

    const token = generateToken(user._id, user.role);
    setAuthCookie(res, token);
    logSecurityEvent('AUTH_LOGIN_SUCCESS', { ip: req.ip, userId: user._id.toString(), role: user.role });

    res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Signed out successfully.' });
};

exports.getMe = (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['phone', 'company', 'abn', 'arcLicence', 'defaultAddress'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};
