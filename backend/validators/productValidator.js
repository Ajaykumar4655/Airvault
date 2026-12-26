const { body } = require('express-validator');
const { handleValidation } = require('./authValidator');

const productValidator = [
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('name').trim().notEmpty().withMessage('Part name is required'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('retailPrice').isFloat({ min: 0 }).withMessage('Valid retail price is required'),
  body('tradePrice').isFloat({ min: 0 }).withMessage('Valid trade price is required'),
  body('stock').isInt({ min: 0 }).withMessage('Valid stock count is required'),
  handleValidation,
];

module.exports = { productValidator };
