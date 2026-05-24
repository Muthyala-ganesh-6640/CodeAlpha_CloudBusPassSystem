const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const { createAuditLog } = require('../middleware/auditLogger');

// @desc    Create booking
// @route   POST /api/bookings
const createBooking = async (req, res, next) => {
  try {
    const { busId, passengers, journeyDate, departureTime, arrivalTime, source, destination } = req.body;

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ success: false, message: 'Bus not found.' });
    if (!bus.isActive) return res.status(400).json({ success: false, message: 'Bus is not available.' });

    const seatCount = passengers.length;
    if (bus.availableSeats < seatCount) {
      return res.status(400).json({ success: false, message: `Only ${bus.availableSeats} seats available.` });
    }

    // Check duplicate booking
    const existingBooking = await Booking.findOne({
      user: req.user._id,
      bus: busId,
      journeyDate: new Date(journeyDate),
      status: { $in: ['pending', 'confirmed'] },
    });
    if (existingBooking) {
      return res.status(400).json({ success: false, message: 'You already have a booking for this bus on this date.' });
    }

    const totalFare = bus.fare * seatCount;

    const booking = await Booking.create({
      user: req.user._id,
      bus: busId,
      passengers,
      journeyDate: new Date(journeyDate),
      departureTime,
      arrivalTime,
      source,
      destination,
      totalFare,
    });

    // Reduce available seats
    bus.availableSeats -= seatCount;
    await bus.save();

    await createAuditLog({
      user: req.user,
      action: 'BOOKING_CREATED',
      resource: 'Booking',
      resourceId: booking._id,
      details: { bookingId: booking.bookingId, totalFare, seatCount },
      req,
    });

    const populatedBooking = await Booking.findById(booking._id).populate('bus', 'busName busNumber busType');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully!',
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user bookings
// @route   GET /api/bookings/my
const getMyBookings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const query = { user: req.user._id };
    if (status) query.status = status;

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('bus', 'busName busNumber busType source destination fare')
      .populate('ticket', 'ticketId status validUntil qrCode')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('bus')
      .populate('user', 'name email phone')
      .populate('ticket')
      .populate('payment');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('bus');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking is already cancelled.' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Cannot cancel a completed booking.' });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = req.body.reason || 'Cancelled by user';
    booking.cancelledAt = new Date();
    await booking.save();

    // Restore seats
    await Bus.findByIdAndUpdate(booking.bus._id, {
      $inc: { availableSeats: booking.passengers.length },
    });

    await createAuditLog({
      user: req.user,
      action: 'BOOKING_CANCELLED',
      resource: 'Booking',
      resourceId: booking._id,
      details: { bookingId: booking.bookingId, reason: booking.cancellationReason },
      req,
      severity: 'medium',
    });

    res.status(200).json({ success: true, message: 'Booking cancelled successfully.', data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings
const getAllBookings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { status, userId } = req.query;

    const query = {};
    if (status) query.status = status;
    if (userId) query.user = userId;

    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .populate('bus', 'busName busNumber source destination')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export bookings CSV (admin)
// @route   GET /api/bookings/export
const exportBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('bus', 'busName busNumber source destination')
      .populate('user', 'name email phone')
      .lean();

    const csvData = bookings.map((b) => ({
      BookingID: b.bookingId,
      User: b.user?.name || '',
      Email: b.user?.email || '',
      Bus: b.bus?.busName || '',
      BusNumber: b.bus?.busNumber || '',
      Source: b.source,
      Destination: b.destination,
      JourneyDate: new Date(b.journeyDate).toLocaleDateString(),
      Passengers: b.passengers.length,
      TotalFare: b.totalFare,
      Status: b.status,
      PaymentStatus: b.paymentStatus,
      BookedOn: new Date(b.createdAt).toLocaleDateString(),
    }));

    const headers = Object.keys(csvData[0] || {});
    const csvRows = [
      headers.join(','),
      ...csvData.map((row) => headers.map((h) => `"${row[h]}"`).join(',')),
    ];

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=bookings.csv');
    res.status(200).send(csvRows.join('\n'));
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getMyBookings, getBooking, cancelBooking, getAllBookings, exportBookings };
