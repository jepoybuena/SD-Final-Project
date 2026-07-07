const User = require('../models/User');
const PaymentMethod = require('../models/PaymentMethod');

// Get User Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('preferredPaymentMethod');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message,
    });
  }
};

// Update User Profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Profile update failed',
      error: error.message,
    });
  }
};

// Add Payment Method
exports.addPaymentMethod = async (req, res) => {
  try {
    const { type, label, cardNumber, expiryMonth, expiryYear, identifier, provider, accountNumber, bankName, accountHolder } =
      req.body;

    let paymentMethodData = {
      userId: req.user.id,
      type,
      label,
      isDefault: false,
    };

    // Set default if it's the first payment method
    const existingMethods = await PaymentMethod.countDocuments({ userId: req.user.id });
    if (existingMethods === 0) {
      paymentMethodData.isDefault = true;
    }

    // Add type-specific details
    if (type === 'card') {
      paymentMethodData.cardDetails = {
        last4: cardNumber.slice(-4),
        expiryMonth,
        expiryYear,
        brand: cardNumber.startsWith('4') ? 'Visa' : 'MasterCard',
      };
    } else if (type === 'e-wallet') {
      paymentMethodData.walletDetails = { identifier, provider };
    } else if (type === 'bank-transfer') {
      paymentMethodData.bankDetails = { accountNumber, bankName, accountHolder };
    }

    const paymentMethod = await PaymentMethod.create(paymentMethodData);

    res.status(201).json({
      success: true,
      message: 'Payment method added successfully',
      paymentMethod,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding payment method',
      error: error.message,
    });
  }
};

// Get Payment Methods
exports.getPaymentMethods = async (req, res) => {
  try {
    const paymentMethods = await PaymentMethod.find({ userId: req.user.id, isActive: true });

    res.status(200).json({
      success: true,
      count: paymentMethods.length,
      paymentMethods,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment methods',
      error: error.message,
    });
  }
};

// Set Default Payment Method
exports.setDefaultPaymentMethod = async (req, res) => {
  try {
    const paymentMethodId = req.params.paymentMethodId || req.body.paymentMethodId;

    if (!paymentMethodId) {
      return res.status(400).json({
        success: false,
        message: 'Payment method ID is required',
      });
    }

    const ownedMethod = await PaymentMethod.findOne({ _id: paymentMethodId, userId: req.user.id });

    if (!ownedMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found',
      });
    }

    // Remove default from all methods
    await PaymentMethod.updateMany({ userId: req.user.id }, { isDefault: false });

    // Set new default
    const paymentMethod = await PaymentMethod.findByIdAndUpdate(paymentMethodId, { isDefault: true }, { new: true });

    res.status(200).json({
      success: true,
      message: 'Default payment method updated',
      paymentMethod,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating payment method',
      error: error.message,
    });
  }
};

// Delete Payment Method
exports.deletePaymentMethod = async (req, res) => {
  try {
    const { paymentMethodId } = req.params;

    const paymentMethod = await PaymentMethod.findOne({ _id: paymentMethodId, userId: req.user.id });

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Payment method not found',
      });
    }

    const wasDefault = paymentMethod.isDefault;
    paymentMethod.isActive = false;
    paymentMethod.isDefault = false;
    await paymentMethod.save();

    if (wasDefault) {
      const replacement = await PaymentMethod.findOne({ userId: req.user.id, isActive: true }).sort({ createdAt: -1 });
      if (replacement) {
        replacement.isDefault = true;
        await replacement.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment method deleted',
      paymentMethod,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting payment method',
      error: error.message,
    });
  }
};
