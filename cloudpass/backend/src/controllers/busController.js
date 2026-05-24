const Bus = require('../models/Bus');
const { createAuditLog } = require('../middleware/auditLogger');

// @desc    Search buses
// @route   GET /api/buses/search
const searchBuses = async (req, res, next) => {
  try {
    const { source, destination, date, busType, minFare, maxFare, sortBy } = req.query;

    if (!source || !destination) {
      return res.status(400).json({ success: false, message: 'Source and destination are required.' });
    }

    const query = {
      source: { $regex: new RegExp(source, 'i') },
      destination: { $regex: new RegExp(destination, 'i') },
      isActive: true,
      availableSeats: { $gt: 0 },
    };

    if (busType) query.busType = busType;
    if (minFare || maxFare) {
      query.fare = {};
      if (minFare) query.fare.$gte = Number(minFare);
      if (maxFare) query.fare.$lte = Number(maxFare);
    }

    let sortOption = {};
    if (sortBy === 'fare_asc') sortOption = { fare: 1 };
    else if (sortBy === 'fare_desc') sortOption = { fare: -1 };
    else if (sortBy === 'rating') sortOption = { rating: -1 };
    else if (sortBy === 'seats') sortOption = { availableSeats: -1 };
    else sortOption = { createdAt: -1 };

    const buses = await Bus.find(query).sort(sortOption);

    res.status(200).json({
      success: true,
      count: buses.length,
      data: buses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all buses (admin)
// @route   GET /api/buses
const getAllBuses = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Bus.countDocuments();
    const buses = await Bus.find().sort({ createdAt: -1 }).skip(skip).limit(limit);

    res.status(200).json({
      success: true,
      count: buses.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: buses,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single bus
// @route   GET /api/buses/:id
const getBus = async (req, res, next) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Bus not found.' });
    }
    res.status(200).json({ success: true, data: bus });
  } catch (error) {
    next(error);
  }
};

// @desc    Create bus (admin)
// @route   POST /api/buses
const createBus = async (req, res, next) => {
  try {
    const bus = await Bus.create(req.body);
    await createAuditLog({
      user: req.user,
      action: 'BUS_CREATED',
      resource: 'Bus',
      resourceId: bus._id,
      details: { busNumber: bus.busNumber, route: `${bus.source} -> ${bus.destination}` },
      req,
    });
    res.status(201).json({ success: true, message: 'Bus created successfully.', data: bus });
  } catch (error) {
    next(error);
  }
};

// @desc    Update bus (admin)
// @route   PUT /api/buses/:id
const updateBus = async (req, res, next) => {
  try {
    const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Bus not found.' });
    }
    await createAuditLog({
      user: req.user,
      action: 'BUS_UPDATED',
      resource: 'Bus',
      resourceId: bus._id,
      details: req.body,
      req,
    });
    res.status(200).json({ success: true, message: 'Bus updated successfully.', data: bus });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete bus (admin)
// @route   DELETE /api/buses/:id
const deleteBus = async (req, res, next) => {
  try {
    const bus = await Bus.findByIdAndDelete(req.params.id);
    if (!bus) {
      return res.status(404).json({ success: false, message: 'Bus not found.' });
    }
    await createAuditLog({
      user: req.user,
      action: 'BUS_DELETED',
      resource: 'Bus',
      resourceId: req.params.id,
      details: { busNumber: bus.busNumber },
      req,
      severity: 'high',
    });
    res.status(200).json({ success: true, message: 'Bus deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get unique routes
// @route   GET /api/buses/routes
const getRoutes = async (req, res, next) => {
  try {
    const sources = await Bus.distinct('source', { isActive: true });
    const destinations = await Bus.distinct('destination', { isActive: true });
    res.status(200).json({ success: true, data: { sources, destinations } });
  } catch (error) {
    next(error);
  }
};

module.exports = { searchBuses, getAllBuses, getBus, createBus, updateBus, deleteBus, getRoutes };
