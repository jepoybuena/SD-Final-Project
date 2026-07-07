const Deposit = require('../models/Deposit');
const User = require('../models/User');
const Payment = require('../models/Payment');
const paymentGateway = require('../utils/paymentGateway');

// Create Deposit Request
exports.createDeposit = async (req, res) => {
  try {
    const { method, amount, reference, cardLast4 } = req.body;

    if (amount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Minimum deposit amount is $1',
      });
    }

    const deposit = await Deposit.create({
      userId: req.user.id,
      method,
      amount,
      reference,
      cardLast4,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Deposit created',
      deposit,
    });
  } catch (error) {
    const status = error.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({
      success: false,
      message: 'Error creating deposit',
      error: error.message,
    });
  }
};

// Process Deposit Payment
exports.processDepositPayment = async (req, res) => {
  try {
    const { depositId, paymentDetails } = req.body;

    const deposit = await Deposit.findById(depositId);
    if (!deposit) {
      return res.status(404).json({
        success: false,
        message: 'Deposit not found',
      });
    }

    // Process payment through gateway
    let paymentResponse;

    if (deposit.method === 'card') {
      paymentResponse = await paymentGateway.processCardPayment(paymentDetails, deposit.amount);
    } else if (deposit.method === 'ewallet' || deposit.method === 'e-wallet') {
      paymentResponse = await paymentGateway.processEWalletPayment(paymentDetails, deposit.amount);
    } else if (deposit.method === 'bank' || deposit.method === 'bank-transfer') {
      paymentResponse = await paymentGateway.processBankTransfer(paymentDetails, deposit.amount);
    }

    // Update deposit status
    if (paymentResponse.success) {
      deposit.status = paymentResponse.status;
      deposit.transactionId = paymentResponse.transactionId;
      deposit.paymentGatewayResponse = paymentResponse;
      deposit.depositedAt = new Date();
      await deposit.save();

      // Create payment record
      await Payment.create({
        userId: req.user.id,
        transactionId: paymentResponse.transactionId,
        amount: deposit.amount,
        type: 'deposit',
        status: paymentResponse.status,
        paymentMethod: deposit.method,
        gatewayResponse: paymentResponse,
      });

      // If payment completed, add to wallet
      if (paymentResponse.status === 'completed') {
        await User.findByIdAndUpdate(req.user.id, {
          $inc: { walletBalance: deposit.amount },
        });
      }
    } else {
      deposit.status = 'failed';
      await deposit.save();
    }

    res.status(200).json({
      success: paymentResponse.success,
      message: paymentResponse.success ? 'Deposit processed' : 'Deposit failed',
      deposit,
      paymentResponse,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error processing deposit',
      error: error.message,
    });
  }
};

// Get User Deposits
exports.getUserDeposits = async (req, res) => {
  try {
    const deposits = await Deposit.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    const totalDeposited = deposits.reduce((sum, d) => sum + (d.status === 'completed' ? d.amount : 0), 0);

    res.status(200).json({
      success: true,
      count: deposits.length,
      totalDeposited,
      deposits,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching deposits',
      error: error.message,
    });
  }
};

// Get Deposit Status
exports.getDepositStatus = async (req, res) => {
  try {
    const { depositId } = req.params;

    const deposit = await Deposit.findById(depositId);
    if (!deposit) {
      return res.status(404).json({
        success: false,
        message: 'Deposit not found',
      });
    }

    // Get status from payment gateway
    if (deposit.transactionId) {
      const gatewayStatus = await paymentGateway.getTransactionStatus(deposit.transactionId);
      if (gatewayStatus.success) {
        deposit.status = gatewayStatus.status;
        await deposit.save();
      }
    }

    res.status(200).json({
      success: true,
      deposit,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching deposit status',
      error: error.message,
    });
  }
};
