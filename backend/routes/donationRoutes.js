const express = require('express');
const router = express.Router();
const {
  createDonation,
  processDonationPayment,
  getUserDonations,
  getDonationStats,
} = require('../controllers/donationController');
const { authMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, createDonation);
router.post('/process', authMiddleware, processDonationPayment);
router.get('/', authMiddleware, getUserDonations);
router.get('/stats', authMiddleware, getDonationStats);

module.exports = router;
