const express = require('express');
const router = express.Router();
const { getDashboard, getAllUsers, toggleUserStatus, getAuditLogs, updateBookingStatus } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle', toggleUserStatus);
router.get('/audit-logs', getAuditLogs);
router.put('/bookings/:id/status', updateBookingStatus);

module.exports = router;
