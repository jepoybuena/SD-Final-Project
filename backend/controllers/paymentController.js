const Payment = require('../models/Payment');
const Donation = require('../models/Donation');
const Deposit = require('../models/Deposit');
const paymentGateway = require('../utils/paymentGateway');

// Get Payment History
exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
      error: error.message,
    });
  }
};

// Get Payment Details
exports.getPaymentDetails = async (req, res) => {
  try {
    const { transactionId } = req.params;

    const payment = await Payment.findOne({
      transactionId,
      userId: req.user.id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      });
    }

    res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment details',
      error: error.message,
    });
  }
};

// Refund Payment
exports.refundPayment = async (req, res) => {
  try {
    const { transactionId, amount } = req.body;

    const payment = await Payment.findOne({
      transactionId,
      userId: req.user.id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      });
    }

    // Process refund through gateway
    const refundResponse = await paymentGateway.refundTransaction(transactionId, amount);

    if (refundResponse.success) {
      payment.status = 'refunded';
      await payment.save();

      // If it was a deposit, reverse wallet balance
      if (payment.type === 'deposit') {
        const deposit = await Deposit.findOne({
          transactionId,
          userId: req.user.id,
        });

        if (deposit) {
          // Reverse wallet balance
          const User = require('../models/User');
          await User.findByIdAndUpdate(req.user.id, {
            $inc: { walletBalance: -payment.amount },
          });
        }
      }
    }

    res.status(200).json({
      success: refundResponse.success,
      message: refundResponse.success ? 'Refund processed' : 'Refund failed',
      refundResponse,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error processing refund',
      error: error.message,
    });
  }
};

// Get Transaction Status
exports.getTransactionStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;

    const gatewayStatus = await paymentGateway.getTransactionStatus(transactionId);

    res.status(200).json({
      success: gatewayStatus.success,
      transaction: gatewayStatus,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching transaction status',
      error: error.message,
    });
  }
};
