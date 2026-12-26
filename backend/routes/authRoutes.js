const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { registerValidator, loginValidator } = require('../validators/authValidator');
const {
  authLimiter,
  preventDuplicateRequest,
  requireDatabase,
} = require('../middleware/securityMiddleware');

router.post(
  '/register',
  requireDatabase,
  authLimiter,
  preventDuplicateRequest(4000),
  registerValidator,
  authController.register
);
router.post(
  '/login',
  requireDatabase,
  authLimiter,
  preventDuplicateRequest(2000),
  loginValidator,
  authController.login
);
router.post('/logout', authController.logout);
router.get('/me', requireDatabase, protect, authController.getMe);
router.put('/profile', requireDatabase, protect, preventDuplicateRequest(3000), authController.updateProfile);

module.exports = router;
