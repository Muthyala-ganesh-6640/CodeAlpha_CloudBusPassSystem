const Ticket = require('../models/Ticket');
const Booking = require('../models/Booking');
const Bus = require('../models/Bus');
const { generateQRCode } = require('../utils/qrGenerator');
const { generateTicketPDF } = require('../utils/pdfGenerator');
const { createAuditLog } = require('../middleware/auditLogger');

// @desc    Get user tickets
// @route   GET /api/tickets/my
const getMyTickets = async (req, res, next) => {
  try {
    const { status, isPass } = req.query;
    const query = { user: req.user._id };
    if (status) query.status = status;
    if (isPass !== undefined) query.isPass = isPass === 'true';

    // Auto-expire tickets
    await Ticket.updateMany(
      { user: req.user._id, validUntil: { $lt: new Date() }, status: 'active' },
      { status: 'expired' }
    );

    const tickets = await Ticket.find(query)
      .populate('booking', 'bookingId source destination journeyDate passengers departureTime arrivalTime')
      .populate('bus', 'busName busNumber busType operator')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: tickets.length, data: tickets });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single ticket
// @route   GET /api/tickets/:id
const getTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('booking')
      .populate('bus')
      .populate('user', 'name email phone');

    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (ticket.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate bus pass
// @route   POST /api/tickets/generate-pass
const generatePass = async (req, res, next) => {
  try {
    const { busId, passType, source, destination } = req.body;

    const bus = await Bus.findById(busId);
    if (!bus) return res.status(404).json({ success: false, message: 'Bus not found.' });

    const validFrom = new Date();
    const validUntil = new Date();

    const passDurations = {
      daily: 1,
      weekly: 7,
      monthly: 30,
      quarterly: 90,
      annual: 365,
    };

    const passFares = {
      daily: bus.fare,
      weekly: bus.fare * 5,
      monthly: bus.fare * 20,
      quarterly: bus.fare * 55,
      annual: bus.fare * 200,
    };

    validUntil.setDate(validUntil.getDate() + (passDurations[passType] || 30));

    // Create a dummy booking for the pass
    const booking = await Booking.create({
      user: req.user._id,
      bus: busId,
      passengers: [{ name: req.user.name, age: req.user.age || 25, gender: 'Male', seatNumber: 'PASS' }],
      journeyDate: validFrom,
      departureTime: '06:00',
      arrivalTime: '23:59',
      source: source || bus.source,
      destination: destination || bus.destination,
      totalFare: passFares[passType] || bus.fare * 20,
      status: 'confirmed',
      paymentStatus: 'paid',
    });

    const ticket = await Ticket.create({
      booking: booking._id,
      user: req.user._id,
      bus: busId,
      ticketType: 'pass',
      passType,
      validFrom,
      validUntil,
      isPass: true,
      status: 'active',
    });

    const qrData = JSON.stringify({
      ticketId: ticket.ticketId,
      passType,
      holder: req.user.name,
      route: `${source || bus.source} -> ${destination || bus.destination}`,
      validUntil: validUntil.toISOString(),
    });
    const qrCode = await generateQRCode(qrData);
    ticket.qrCode = qrCode;
    await ticket.save();

    booking.ticket = ticket._id;
    await booking.save();

    await createAuditLog({
      user: req.user,
      action: 'PASS_GENERATED',
      resource: 'Ticket',
      resourceId: ticket._id,
      details: { ticketId: ticket.ticketId, passType, validUntil },
      req,
    });

    const populatedTicket = await Ticket.findById(ticket._id)
      .populate('booking')
      .populate('bus', 'busName busNumber busType');

    res.status(201).json({
      success: true,
      message: `${passType} bus pass generated successfully!`,
      data: populatedTicket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download ticket PDF
// @route   GET /api/tickets/:id/download
const downloadTicketPDF = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('booking')
      .populate('bus')
      .populate('user', 'name email phone');

    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found.' });

    if (ticket.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    ticket.downloadCount += 1;
    await ticket.save();

    await createAuditLog({
      user: req.user,
      action: 'TICKET_DOWNLOADED',
      resource: 'Ticket',
      resourceId: ticket._id,
      details: { ticketId: ticket.ticketId },
      req,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=ticket-${ticket.ticketId}.pdf`);

    const pdfDoc = await generateTicketPDF(ticket);
    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tickets (admin)
// @route   GET /api/tickets
const getAllTickets = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Ticket.countDocuments();
    const tickets = await Ticket.find()
      .populate('user', 'name email')
      .populate('bus', 'busName busNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: tickets.length,
      total,
      pages: Math.ceil(total / limit),
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyTickets, getTicket, generatePass, downloadTicketPDF, getAllTickets };
