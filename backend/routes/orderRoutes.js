const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const {
  orderLimiter,
  preventDuplicateRequest,
  requireDatabase,
} = require('../middleware/securityMiddleware');

router.use(requireDatabase);
router.post('/', orderLimiter, preventDuplicateRequest(5000), optionalAuth, orderController.createOrder);
router.get('/my', protect, orderController.getMyOrders);
router.get('/', protect, authorize('admin'), orderController.getAllOrders);
router.get('/:id', protect, orderController.getOrderById);
router.patch('/:id/status', protect, authorize('admin'), orderController.updateOrderStatus);

module.exports = router;
