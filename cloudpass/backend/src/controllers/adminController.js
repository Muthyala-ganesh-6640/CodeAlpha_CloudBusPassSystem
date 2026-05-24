const User = require('../models/User');
const Bus = require('../models/Bus');
const Booking = require('../models/Booking');
const Ticket = require('../models/Ticket');
const Payment = require('../models/Payment');
const AuditLog = require('../models/AuditLog');

// @desc    Get dashboard analytics
// @route   GET /api/admin/dashboard
const getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalBuses,
      totalBookings,
      totalTickets,
      confirmedBookings,
      cancelledBookings,
      totalRevenue,
      activeTickets,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Bus.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Ticket.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Payment.aggregate([
        { $match: { status: 'success' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Ticket.countDocuments({ status: 'active' }),
    ]);

    // Monthly bookings for chart
    const monthlyBookings = await Booking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
          revenue: { $sum: '$totalFare' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);

    // Booking status distribution
    const bookingStatusDist = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Top routes
    const topRoutes = await Booking.aggregate([
      {
        $group: {
          _id: { source: '$source', destination: '$destination' },
          count: { $sum: 1 },
          revenue: { $sum: '$totalFare' },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    // Recent bookings
    const recentBookings = await Booking.find()
      .populate('user', 'name email')
      .populate('bus', 'busName busNumber')
      .sort({ createdAt: -1 })
      .limit(5);

    // Recent users
    const recentUsers = await User.find({ role: 'user' })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalBuses,
          totalBookings,
          totalTickets,
          confirmedBookings,
          cancelledBookings,
          totalRevenue: totalRevenue[0]?.total || 0,
          activeTickets,
        },
        charts: {
          monthlyBookings,
          bookingStatusDist,
          topRoutes,
        },
        recent: {
          bookings: recentBookings,
          users: recentUsers,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { search, role } = req.query;

    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      pages: Math.ceil(total / limit),
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user status (admin)
// @route   PUT /api/admin/users/:id/toggle
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get audit logs (admin)
// @route   GET /api/admin/audit-logs
const getAuditLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { resource, action, severity } = req.query;

    const query = {};
    if (resource) query.resource = resource;
    if (action) query.action = { $regex: action, $options: 'i' };
    if (severity) query.severity = severity;

    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: logs.length,
      total,
      pages: Math.ceil(total / limit),
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (admin)
// @route   PUT /api/admin/bookings/:id/status
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email').populate('bus', 'busName');

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    res.status(200).json({ success: true, message: 'Booking status updated.', data: booking });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard, getAllUsers, toggleUserStatus, getAuditLogs, updateBookingStatus };
