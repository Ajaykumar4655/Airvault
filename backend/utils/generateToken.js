const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/validateEnv');

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
  path: '/',
});

const generateToken = (userId, role) =>
  jwt.sign({ id: userId, role }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const setAuthCookie = (res, token) => {
  res.cookie('airvault_token', token, {
    ...cookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearAuthCookie = (res) => {
  res.clearCookie('airvault_token', cookieOptions());
};

module.exports = { generateToken, setAuthCookie, clearAuthCookie };
