const Donation = require('../models/Donation');
const User = require('../models/User');
const Payment = require('../models/Payment');
const paymentGateway = require('../utils/paymentGateway');

// Create Donation
exports.createDonation = async (req, res) => {
  try {
    const { category, amount, paymentMethodId, notes } = req.body;

    // Validate amount
    if (amount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Minimum donation amount is $1',
      });
    }

    // Create donation
    const donation = await Donation.create({
      donorId: req.user.id,
      category,
      amount,
      paymentMethodId,
      status: 'pending',
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Donation created',
      donation,
    });
  } catch (error) {
    const status = error.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({
      success: false,
      message: 'Error creating donation',
      error: error.message,
    });
  }
};

// Process Donation Payment
exports.processDonationPayment = async (req, res) => {
  try {
    const { donationId, paymentDetails } = req.body;

    const donation = await Donation.findById(donationId);
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found',
      });
    }

    // Process payment through gateway
    let paymentResponse;

    if (paymentDetails.type === 'card') {
      paymentResponse = await paymentGateway.processCardPayment(paymentDetails, donation.amount);
    } else if (paymentDetails.type === 'e-wallet') {
      paymentResponse = await paymentGateway.processEWalletPayment(paymentDetails, donation.amount);
    } else if (paymentDetails.type === 'wallet') {
      const user = await User.findById(req.user.id);
      if (user.walletBalance < donation.amount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient wallet balance',
        });
      }
      user.walletBalance -= donation.amount;
      await user.save();
      
      paymentResponse = {
        success: true,
        transactionId: `WAL_${Date.now()}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        status: 'completed',
        amount: donation.amount
      };
    }

    // Update donation status
    if (paymentResponse.success) {
      donation.status = 'completed';
      donation.transactionId = paymentResponse.transactionId;
      await donation.save();

      // Create payment record
      await Payment.create({
        userId: req.user.id,
        transactionId: paymentResponse.transactionId,
        amount: donation.amount,
        type: 'donation',
        status: 'completed',
        paymentMethod: paymentDetails.type,
        gatewayResponse: paymentResponse,
      });

      // Update user total donated
      await User.findByIdAndUpdate(req.user.id, {
        $inc: { totalDonated: donation.amount },
      });
    } else {
      donation.status = 'failed';
      await donation.save();
    }

    res.status(200).json({
      success: paymentResponse.success,
      message: paymentResponse.success ? 'Donation completed' : 'Donation failed',
      donation,
      paymentResponse,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error processing donation',
      error: error.message,
    });
  }
};

// Get User Donations
exports.getUserDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ donorId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);

    const totalAmount = donations.reduce((sum, d) => sum + (d.status === 'completed' ? d.amount : 0), 0);

    res.status(200).json({
      success: true,
      count: donations.length,
      totalAmount,
      donations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching donations',
      error: error.message,
    });
  }
};

// Get Donation Stats
exports.getDonationStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const donations = await Donation.find({
      donorId: req.user.id,
      status: 'completed',
    });

    const statsByCategory = {};
    donations.forEach((donation) => {
      if (!statsByCategory[donation.category]) {
        statsByCategory[donation.category] = { count: 0, total: 0 };
      }
      statsByCategory[donation.category].count += 1;
      statsByCategory[donation.category].total += donation.amount;
    });

    res.status(200).json({
      success: true,
      stats: {
        totalDonated: user.totalDonated,
        donationCount: donations.length,
        byCategory: statsByCategory,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching stats',
      error: error.message,
    });
  }
};
