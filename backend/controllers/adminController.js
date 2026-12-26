const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const [totalProducts, lowStockCount, totalOrders, totalUsers, revenueAgg] =
      await Promise.all([
        Product.countDocuments(),
        Product.countDocuments({ stock: { $lte: 15 } }),
        Order.countDocuments(),
        User.countDocuments(),
        Order.aggregate([{ $group: { _id: null, revenue: { $sum: '$total' } } }]),
      ]);

    res.json({
      success: true,
      stats: {
        totalProducts,
        lowStockCount,
        totalOrders,
        totalUsers,
        revenue: revenueAgg[0]?.revenue || 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

exports.updateTradeStatus = async (req, res, next) => {
  try {
    const { isTradeApproved } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        isTradeApproved: Boolean(isTradeApproved),
        role: isTradeApproved ? 'trade' : 'customer',
      },
      { returnDocument: 'after' }
    ).select('-password');
    if (!user) throw new ApiError(404, 'User not found');
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
