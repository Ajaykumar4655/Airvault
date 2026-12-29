const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const {
  orderLimiter,
  preventDuplicateRequest,
  requireDatabase,
  validateObjectId,
} = require('../middleware/securityMiddleware');
const {
  createOrderValidator,
  updateOrderStatusValidator,
} = require('../validators/orderValidator');

router.use(requireDatabase);
router.post(
  '/',
  orderLimiter,
  preventDuplicateRequest(5000),
  optionalAuth,
  createOrderValidator,
  orderController.createOrder
);
router.get('/my', protect, orderController.getMyOrders);
router.get('/', protect, authorize('admin'), orderController.getAllOrders);
router.get('/:id', protect, validateObjectId('id'), orderController.getOrderById);
router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  updateOrderStatusValidator,
  orderController.updateOrderStatus
);

module.exports = router;
