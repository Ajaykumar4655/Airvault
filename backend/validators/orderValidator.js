const { body } = require('express-validator');
const { handleValidation } = require('./authValidator');

const ALLOWED_SHIPPING = new Set([
  'auspost_standard',
  'auspost_express',
  'startrack_road',
  'guildford_pickup',
]);

const ALLOWED_STATES = new Set(['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT']);

const createOrderValidator = [
  body('customerName')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Customer name must be between 2 and 120 characters.'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email address is required.'),
  body('phone').optional().trim().isLength({ max: 25 }).withMessage('Phone number is too long.'),
  body('poNumber').optional().trim().isLength({ max: 60 }).withMessage('PO number is too long.'),
  body('shippingMethodId')
    .optional()
    .custom((v) => {
      if (!ALLOWED_SHIPPING.has(v)) throw new Error('Invalid shipping method.');
      return true;
    }),
  body('shippingAddress.state')
    .optional()
    .custom((v) => {
      if (v && !ALLOWED_STATES.has(String(v).toUpperCase())) {
        throw new Error('Invalid Australian state code.');
      }
      return true;
    }),
  body('shippingAddress.postcode')
    .optional()
    .custom((v) => {
      if (v && !/^\d{4}$/.test(String(v).trim())) {
        throw new Error('Australian postcode must be 4 digits.');
      }
      return true;
    }),
  body('items')
    .isArray({ min: 1, max: 100 })
    .withMessage('Order must contain between 1 and 100 line items.'),
  body('items.*.qty')
    .isInt({ min: 1, max: 500 })
    .withMessage('Each item quantity must be between 1 and 500.'),
  handleValidation,
];

const updateOrderStatusValidator = [
  body('status')
    .optional()
    .isIn(['pending', 'confirmed', 'packing', 'dispatched', 'delivered', 'cancelled'])
    .withMessage('Invalid order status.'),
  body('carrier')
    .optional()
    .isIn(['Australia Post', 'StarTrack', 'Counter Pickup'])
    .withMessage('Invalid carrier name.'),
  body('trackingNumber').optional().trim().isLength({ max: 64 }),
  handleValidation,
];

module.exports = { createOrderValidator, updateOrderStatusValidator };
