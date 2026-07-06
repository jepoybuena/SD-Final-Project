const mongoose = require('mongoose');

const paymentMethodSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['card', 'e-wallet', 'bank-transfer'],
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    cardDetails: {
      last4: String,
      expiryMonth: Number,
      expiryYear: Number,
      brand: String,
    },
    walletDetails: {
      identifier: String,
      provider: String,
    },
    bankDetails: {
      accountNumber: String,
      bankName: String,
      accountHolder: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PaymentMethod', paymentMethodSchema);
