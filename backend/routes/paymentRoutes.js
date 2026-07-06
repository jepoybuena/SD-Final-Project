const express = require('express');
const router = express.Router();
const {
  getPaymentHistory,
  getPaymentDetails,
  refundPayment,
  getTransactionStatus,
} = require('../controllers/paymentController');
const { authMiddleware } = require('../middleware/auth');

router.get('/history', authMiddleware, getPaymentHistory);
router.get('/:transactionId', authMiddleware, getPaymentDetails);
router.post('/refund', authMiddleware, refundPayment);
router.get('/:transactionId/status', authMiddleware, getTransactionStatus);

module.exports = router;
