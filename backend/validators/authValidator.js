const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

const isAtLeast18 = (dobValue) => {
  const dob = new Date(dobValue);
  if (Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 18 && age <= 120;
};

const registerValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Full name / login name must be between 2 and 60 characters.'),
  body('email').isEmail().normalizeEmail().withMessage('Please enter a valid email address.'),
  body('password')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be at least 6 characters long.'),
  body('dateOfBirth')
    .notEmpty()
    .withMessage('Date of birth is required (18+ age verification).')
    .custom((value) => {
      if (!isAtLeast18(value)) {
        throw new Error('You must be at least 18 years old to register an AirVault account.');
      }
      return true;
    }),
  body('acceptedGuidelines')
    .custom((value) => value === true || value === 'true')
    .withMessage('You must accept the AirVault Trade, Safety & Usage Guidelines to register.'),
  handleValidation,
];

const loginValidator = [
  body('identifier')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Email or login name is required.'),
  body('email').optional().trim(),
  body('password').notEmpty().withMessage('Password is required.'),
  (req, res, next) => {
    const id = req.body.identifier || req.body.email;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email or full name to sign in.',
      });
    }
    next();
  },
  handleValidation,
];

module.exports = { registerValidator, loginValidator, handleValidation, isAtLeast18 };
