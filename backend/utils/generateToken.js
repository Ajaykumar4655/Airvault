const jwt = require('jsonwebtoken');

const generateToken = (userId, role) =>
  jwt.sign({ id: userId, role }, process.env.JWT_SECRET || 'airvault_dev_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const setAuthCookie = (res, token) => {
  res.cookie('airvault_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

module.exports = { generateToken, setAuthCookie };
