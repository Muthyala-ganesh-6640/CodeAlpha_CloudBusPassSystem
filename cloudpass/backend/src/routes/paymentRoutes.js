const express = require('express');
const router = express.Router();
const { processPayment, getMyPayments, getAllPayments, getPaymentSummary } = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/process', protect, processPayment);
router.get('/my', protect, getMyPayments);
router.get('/summary', protect, adminOnly, getPaymentSummary);
router.get('/', protect, adminOnly, getAllPayments);

module.exports = router;
