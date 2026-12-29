const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const { logSecurityEvent } = require('../utils/securityLogger');

const ALLOWED_CATEGORIES = new Set([
  'compressors',
  'air-filtration',
  'fan-motors',
  'run-capacitors',
  'refrigeration-brassware',
  'controls-sensors',
]);

// Escape regex metacharacters to prevent ReDoS / regex injection attacks
const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.getProducts = async (req, res, next) => {
  try {
    const { category, search, inStock, sort } = req.query;
    const filter = {};

    if (category && category !== 'all' && ALLOWED_CATEGORIES.has(String(category))) {
      filter.category = String(category);
    }
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (search && typeof search === 'string') {
      const safeSearch = escapeRegex(search.slice(0, 80).trim());
      if (safeSearch) {
        filter.$or = [
          { name: { $regex: safeSearch, $options: 'i' } },
          { sku: { $regex: safeSearch, $options: 'i' } },
          { brand: { $regex: safeSearch, $options: 'i' } },
        ];
      }
    }

    let query = Product.find(filter);
    if (sort === 'price-asc') query = query.sort({ retailPrice: 1 });
    else if (sort === 'price-desc') query = query.sort({ retailPrice: -1 });
    else if (sort === 'name-asc') query = query.sort({ name: 1 });
    else query = query.sort({ isFeatured: -1, createdAt: -1 });

    const products = await query;
    res.json({ success: true, count: products.length, products });
  } catch (err) {
    next(err);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found');
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    res.json({ success: true, categories: counts });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (req.file) payload.image = `/uploads/${req.file.filename}`;
    const product = await Product.create(payload);
    logSecurityEvent('ADMIN_PRODUCT_CREATED', { userId: req.user._id.toString(), sku: product.sku });
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (req.file) payload.image = `/uploads/${req.file.filename}`;
    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!product) throw new ApiError(404, 'Product not found');
    logSecurityEvent('ADMIN_PRODUCT_UPDATED', { userId: req.user._id.toString(), sku: product.sku });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found');
    logSecurityEvent('ADMIN_PRODUCT_DELETED', { userId: req.user._id.toString(), sku: product.sku });
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};
