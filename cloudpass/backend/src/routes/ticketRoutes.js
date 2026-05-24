const express = require('express');
const router = express.Router();
const { getMyTickets, getTicket, generatePass, downloadTicketPDF, getAllTickets } = require('../controllers/ticketController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/my', protect, getMyTickets);
router.get('/', protect, adminOnly, getAllTickets);
router.post('/generate-pass', protect, generatePass);
router.get('/:id/download', protect, downloadTicketPDF);
router.get('/:id', protect, getTicket);

module.exports = router;
