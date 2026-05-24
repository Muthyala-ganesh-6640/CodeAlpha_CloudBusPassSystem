const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Ticket = require('../models/Ticket');
const { createAuditLog } = require('../middleware/auditLogger');
const { generateQRCode } = require('../utils/qrGenerator');

// @desc    Process payment (dummy gateway)
// @route   POST /api/payments/process
const processPayment = async (req, res, next) => {
  try {
    const { bookingId, method, cardNumber, upiId, amount } = req.body;

    const booking = await Booking.findById(bookingId).populate('bus');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Payment already completed.' });
    }

    // Simulate payment processing (90% success rate)
    const isSuccess = Math.random() > 0.1;

    const paymentData = {
      booking: booking._id,
      user: req.user._id,
      amount: booking.totalFare,
      method,
      status: isSuccess ? 'success' : 'failed',
      gatewayResponse: {
        gateway: 'CloudPay',
        timestamp: new Date().toISOString(),
        message: isSuccess ? 'Payment processed successfully' : 'Payment declined',
      },
    };

    if (method === 'card' && cardNumber) {
      paymentData.cardLast4 = cardNumber.slice(-4);
    }
    if (method === 'upi' && upiId) {
      paymentData.upiId = upiId;
    }
    if (isSuccess) {
      paymentData.paidAt = new Date();
    }

    const payment = await Payment.create(paymentData);

    if (isSuccess) {
      booking.paymentStatus = 'paid';
      booking.status = 'confirmed';
      booking.payment = payment._id;
      await booking.save();

      // Generate ticket
      const validFrom = new Date(booking.journeyDate);
      const validUntil = new Date(booking.journeyDate);
      validUntil.setHours(23, 59, 59);

      const ticket = await Ticket.create({
        booking: booking._id,
        user: req.user._id,
        bus: booking.bus._id,
        validFrom,
        validUntil,
        ticketType: 'single',
      });

      // Generate QR code
      const qrData = JSON.stringify({
        ticketId: ticket.ticketId,
        bookingId: booking.bookingId,
        passenger: booking.passengers[0]?.name,
        route: `${booking.source} -> ${booking.destination}`,
        date: booking.journeyDate,
      });
      const qrCode = await generateQRCode(qrData);
      ticket.qrCode = qrCode;
      await ticket.save();

      booking.ticket = ticket._id;
      await booking.save();

      await createAuditLog({
        user: req.user,
        action: 'PAYMENT_SUCCESS',
        resource: 'Payment',
        resourceId: payment._id,
        details: { paymentId: payment.paymentId, amount: payment.amount, method },
        req,
      });

      return res.status(200).json({
        success: true,
        message: 'Payment successful! Ticket generated.',
        data: {
          payment,
          ticket,
          booking,
        },
      });
    } else {
      booking.paymentStatus = 'failed';
      await booking.save();

      await createAuditLog({
        user: req.user,
        action: 'PAYMENT_FAILED',
        resource: 'Payment',
        resourceId: payment._id,
        details: { paymentId: payment.paymentId, amount: payment.amount, method },
        req,
        status: 'failure',
        severity: 'medium',
      });

      return res.status(400).json({
        success: false,
        message: 'Payment failed. Please try again.',
        data: { payment },
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user payments
// @route   GET /api/payments/my
const getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate('booking', 'bookingId source destination journeyDate')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments (admin)
// @route   GET /api/payments
const getAllPayments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Payment.countDocuments();
    const payments = await Payment.find()
      .populate('user', 'name email')
      .populate('booking', 'bookingId source destination')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      pages: Math.ceil(total / limit),
      data: payments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment summary (admin analytics)
// @route   GET /api/payments/summary
const getPaymentSummary = async (req, res, next) => {
  try {
    const summary = await Payment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
        },
      },
    ]);

    const methodBreakdown = await Payment.aggregate([
      { $match: { status: 'success' } },
      {
        $group: {
          _id: '$method',
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
        },
      },
    ]);

    const monthlyRevenue = await Payment.aggregate([
      { $match: { status: 'success' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    res.status(200).json({
      success: true,
      data: { summary, methodBreakdown, monthlyRevenue },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { processPayment, getMyPayments, getAllPayments, getPaymentSummary };
