const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  addPaymentMethod,
  getPaymentMethods,
  setDefaultPaymentMethod,
  deletePaymentMethod,
} = require('../controllers/userController');
const { authMiddleware } = require('../middleware/auth');

router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.post('/payment-methods', authMiddleware, addPaymentMethod);
router.get('/payment-methods', authMiddleware, getPaymentMethods);
router.put('/payment-methods/:paymentMethodId/default', authMiddleware, setDefaultPaymentMethod);
router.delete('/payment-methods/:paymentMethodId', authMiddleware, deletePaymentMethod);

module.exports = router;
