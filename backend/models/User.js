const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, trim: true, default: '' },
    company: { type: String, trim: true, default: '' },
    abn: { type: String, trim: true, default: '' },
    arcLicence: { type: String, trim: true, default: '' },
    dateOfBirth: { type: Date },
    acceptedGuidelines: { type: Boolean, default: false },
    guidelinesAcceptedAt: { type: Date },
    role: {
      type: String,
      enum: ['customer', 'trade', 'admin'],
      default: 'customer',
    },
    isTradeApproved: { type: Boolean, default: false },
    isTradeRequest: { type: Boolean, default: false },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    defaultAddress: {
      street: { type: String, default: '' },
      suburb: { type: String, default: '' },
      state: { type: String, default: 'NSW' },
      postcode: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.username && this.name) {
    this.username = this.name.toLowerCase().trim();
  }
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.isLocked = function () {
  return Boolean(this.lockUntil && this.lockUntil.getTime() > Date.now());
};

module.exports = mongoose.model('User', userSchema);
