const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    poNumber: { type: String, default: '' },
    items: [orderItemSchema],
    shippingAddress: {
      street: String,
      suburb: String,
      state: String,
      postcode: String,
    },
    shippingMethodId: { type: String, default: 'auspost_standard' },
    carrier: {
      type: String,
      enum: ['Australia Post', 'StarTrack', 'Counter Pickup'],
      default: 'Australia Post',
    },
    trackingNumber: { type: String, default: '' },
    subtotal: { type: Number, required: true },
    shippingCost: { type: Number, required: true, default: 0 },
    gst: { type: Number, required: true },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'packing', 'dispatched', 'delivered', 'cancelled'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
