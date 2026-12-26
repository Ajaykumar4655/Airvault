const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, index: true },
    brand: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'compressors',
        'air-filtration',
        'fan-motors',
        'run-capacitors',
        'refrigeration-brassware',
        'controls-sensors',
      ],
    },
    description: { type: String, default: '' },
    retailPrice: { type: Number, required: true, min: 0 },
    tradePrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    weightKg: { type: Number, default: 1 },
    isBulky: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    arcRequired: { type: Boolean, default: false },
    voltage: { type: String, default: '' },
    refrigerant: { type: String, default: '' },
    warranty: { type: String, default: '12 Months' },
    specs: { type: Map, of: String, default: {} },
    image: { type: String, default: '' },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', sku: 'text', brand: 'text', description: 'text' });

productSchema.pre('save', function () {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
});

module.exports = mongoose.model('Product', productSchema);
