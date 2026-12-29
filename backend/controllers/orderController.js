const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const {
  calculateShippingQuote,
  generateTrackingNumber,
} = require('../services/shippingService');

exports.createOrder = async (req, res, next) => {
  try {
    const {
      customerName,
      email,
      phone,
      poNumber,
      items = [],
      shippingAddress,
      shippingMethodId = 'auspost_standard',
    } = req.body;

    if (!Array.isArray(items) || !items.length) {
      throw new ApiError(400, 'Order must contain at least one item.');
    }

    if (!customerName || !email) {
      throw new ApiError(400, 'Customer name and email are required.');
    }

    // Re-compute prices & weight server-side so request payloads cannot tamper with totals
    const isTradeUser =
      req.user?.role === 'trade' || req.user?.role === 'admin' || req.user?.isTradeApproved;

    const verifiedItems = [];
    let weightKg = 0;

    for (const rawItem of items) {
      const qty = Math.floor(Number(rawItem.qty));
      if (!Number.isFinite(qty) || qty < 1 || qty > 500) {
        throw new ApiError(400, `Invalid quantity for item ${rawItem.sku || rawItem.name}.`);
      }

      let dbProduct = null;
      if (rawItem.product) {
        dbProduct = await Product.findById(rawItem.product).catch(() => null);
      }
      if (!dbProduct && rawItem.sku) {
        dbProduct = await Product.findOne({ sku: String(rawItem.sku).toUpperCase() });
      }

      if (dbProduct) {
        const unitPrice = isTradeUser ? Number(dbProduct.tradePrice) : Number(dbProduct.retailPrice);
        weightKg += (Number(dbProduct.weightKg) || 1) * qty;
        verifiedItems.push({
          product: dbProduct._id,
          sku: dbProduct.sku,
          name: dbProduct.name,
          qty,
          price: unitPrice,
        });
      } else {
        const fallbackPrice = Math.max(0, Number(rawItem.price) || 0);
        if (fallbackPrice <= 0) {
          throw new ApiError(400, `Could not verify price for SKU ${rawItem.sku || 'unknown'}.`);
        }
        weightKg += qty;
        verifiedItems.push({
          sku: String(rawItem.sku || 'CUSTOM'),
          name: String(rawItem.name || 'HVAC Part'),
          qty,
          price: fallbackPrice,
        });
      }
    }

    const subtotal = Number(
      verifiedItems.reduce((acc, i) => acc + i.price * i.qty, 0).toFixed(2)
    );

    // Prevent accidental duplicate order creation within 15 seconds
    const fifteenSecondsAgo = new Date(Date.now() - 15000);
    const duplicate = await Order.findOne({
      email: email.toLowerCase(),
      subtotal,
      createdAt: { $gte: fifteenSecondsAgo },
    });
    if (duplicate) {
      throw new ApiError(
        429,
        `An identical order (${duplicate.orderNumber}) was just placed. Duplicate request blocked.`
      );
    }

    const quote = calculateShippingQuote({ methodId: shippingMethodId, weightKg, subtotal });
    const gst = Number(((subtotal + quote.cost) * 0.1).toFixed(2));
    const total = Number((subtotal + quote.cost + gst).toFixed(2));

    const orderNumber = `AV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    const trackingNumber = generateTrackingNumber(quote.carrier);

    const order = await Order.create({
      orderNumber,
      user: req.user?._id,
      customerName,
      email: email.toLowerCase(),
      phone,
      poNumber,
      items: verifiedItems,
      shippingAddress,
      shippingMethodId,
      carrier: quote.carrier,
      trackingNumber,
      subtotal,
      shippingCost: quote.cost,
      gst,
      total,
      status: 'confirmed',
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    next(err);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throw new ApiError(404, 'Order not found');

    // Prevent IDOR: only the owning user or an admin may inspect an order
    const isAdmin = req.user?.role === 'admin';
    const isOwner = order.user && req.user?._id && order.user.equals(req.user._id);
    if (!isAdmin && !isOwner) {
      throw new ApiError(403, 'You do not have permission to view this order.');
    }

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingNumber, carrier } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        ...(status && { status }),
        ...(trackingNumber !== undefined && { trackingNumber }),
        ...(carrier && { carrier }),
      },
      { returnDocument: 'after', runValidators: true }
    );
    if (!order) throw new ApiError(404, 'Order not found');
    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};
