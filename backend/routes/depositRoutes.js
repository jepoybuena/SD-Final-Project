const express = require('express');
const router = express.Router();
const {
  createDeposit,
  processDepositPayment,
  getUserDeposits,
  getDepositStatus,
} = require('../controllers/depositController');
const { authMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, createDeposit);
router.post('/process', authMiddleware, processDepositPayment);
router.get('/', authMiddleware, getUserDeposits);
router.get('/:depositId/status', authMiddleware, getDepositStatus);

module.exports = router;
