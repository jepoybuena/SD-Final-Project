const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getUserDetails,
  updateUserStatus,
  getAllDonations,
  getDonationReports,
} = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/stats', authMiddleware, adminMiddleware, getDashboardStats);
router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.get('/users/:userId', authMiddleware, adminMiddleware, getUserDetails);
router.put('/users/:userId/status', authMiddleware, adminMiddleware, updateUserStatus);
router.get('/donations', authMiddleware, adminMiddleware, getAllDonations);
router.get('/reports/donations', authMiddleware, adminMiddleware, getDonationReports);

module.exports = router;
