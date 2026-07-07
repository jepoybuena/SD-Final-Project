const User = require('../models/User');
const Donation = require('../models/Donation');
const Deposit = require('../models/Deposit');
const Payment = require('../models/Payment');
const PaymentMethod = require('../models/PaymentMethod');

// Get Dashboard Stats
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeDonors = await User.countDocuments({ role: 'donor', isActive: true });
    const totalDonations = await Donation.countDocuments({ status: 'completed' });
    const totalDeposits = await Deposit.countDocuments({ status: 'completed' });

    const totalDonationAmount = await Donation.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalDepositAmount = await Deposit.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const stats = {
      totalUsers,
      activeDonors,
      totalDonations,
      totalDeposits,
      totalDonationAmount: totalDonationAmount[0]?.total || 0,
      totalDepositAmount: totalDepositAmount[0]?.total || 0,
    };

    res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching stats',
      error: error.message,
    });
  }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const users = await User.find({ role: 'donor' })
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments({ role: 'donor' });

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message,
    });
  }
};

// Get User Details (Admin)
exports.getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password').populate('preferredPaymentMethod');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const donations = await Donation.find({ donorId: userId });
    const deposits = await Deposit.find({ userId });
    const paymentMethods = await PaymentMethod.find({ userId, isActive: true });

    res.status(200).json({
      success: true,
      user,
      donations,
      deposits,
      paymentMethods,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user details',
      error: error.message,
    });
  }
};

// Update User Status (Enable/Disable)
exports.updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(userId, { isActive }, { new: true });

    res.status(200).json({
      success: true,
      message: `User ${isActive ? 'enabled' : 'disabled'}`,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating user status',
      error: error.message,
    });
  }
};

// Get All Donations
exports.getAllDonations = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;

    const query = status ? { status } : {};
    const donations = await Donation.find(query)
      .populate('donorId', 'name email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Donation.countDocuments(query);

    res.status(200).json({
      success: true,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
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

// Get Donation Reports
exports.getDonationReports = async (req, res) => {
  try {
    const donations = await Donation.find({ status: 'completed' });

    const byCategory = {};
    donations.forEach((donation) => {
      if (!byCategory[donation.category]) {
        byCategory[donation.category] = { count: 0, total: 0 };
      }
      byCategory[donation.category].count += 1;
      byCategory[donation.category].total += donation.amount;
    });

    res.status(200).json({
      success: true,
      totalDonations: donations.length,
      byCategory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating reports',
      error: error.message,
    });
  }
};
