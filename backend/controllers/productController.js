const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');

exports.getProducts = async (req, res, next) => {
  try {
    const { category, search, inStock, sort } = req.query;
    const filter = {};

    if (category && category !== 'all') filter.category = category;
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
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
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new ApiError(404, 'Product not found');
    res.json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
};
