const mongoose = require('mongoose');

const depositSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    method: {
      type: String,
      enum: ['e-wallet', 'card', 'bank-transfer'],
      required: [true, 'Please select a deposit method'],
    },
    amount: {
      type: Number,
      required: [true, 'Please provide an amount'],
      min: [1, 'Minimum deposit is $1'],
    },
    reference: String,
    cardLast4: String,
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    transactionId: String,
    paymentGatewayResponse: mongoose.Schema.Types.Mixed,
    depositedAt: Date,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deposit', depositSchema);
