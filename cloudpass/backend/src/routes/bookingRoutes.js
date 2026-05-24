const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getBooking, cancelBooking, getAllBookings, exportBookings } = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/export', protect, adminOnly, exportBookings);
router.get('/my', protect, getMyBookings);
router.get('/', protect, adminOnly, getAllBookings);
router.post('/', protect, createBooking);
router.get('/:id', protect, getBooking);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;
