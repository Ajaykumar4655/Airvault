const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { productValidator } = require('../validators/productValidator');
const { validateObjectId } = require('../middleware/securityMiddleware');

router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', validateObjectId('id'), productController.getProductById);

router.post(
  '/',
  protect,
  authorize('admin'),
  upload.single('image'),
  productValidator,
  productController.createProduct
);
router.put(
  '/:id',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  upload.single('image'),
  productController.updateProduct
);
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  productController.deleteProduct
);

module.exports = router;
