const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  departureTime: { type: String, required: true },
  arrivalTime: { type: String, required: true },
  days: [{
    type: String,
    enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  }],
});

const busSchema = new mongoose.Schema({
  busNumber: {
    type: String,
    required: [true, 'Bus number is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  busName: {
    type: String,
    required: [true, 'Bus name is required'],
    trim: true,
  },
  busType: {
    type: String,
    enum: ['AC', 'Non-AC', 'Sleeper', 'Semi-Sleeper', 'Volvo', 'Mini'],
    default: 'AC',
  },
  source: {
    type: String,
    required: [true, 'Source is required'],
    trim: true,
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true,
  },
  totalSeats: {
    type: Number,
    required: true,
    min: 1,
    max: 60,
    default: 40,
  },
  availableSeats: {
    type: Number,
    default: function () { return this.totalSeats; },
  },
  fare: {
    type: Number,
    required: [true, 'Fare is required'],
    min: 0,
  },
  distance: {
    type: Number,
    required: true,
    min: 0,
  },
  duration: {
    type: String,
    required: true,
  },
  schedule: [scheduleSchema],
  amenities: [{
    type: String,
    enum: ['WiFi', 'Charging Port', 'AC', 'Water Bottle', 'Blanket', 'Snacks', 'Entertainment'],
  }],
  operator: {
    type: String,
    trim: true,
    default: 'CloudPass Transport',
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 4.0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  image: {
    type: String,
    default: '',
  },
}, { timestamps: true });

busSchema.index({ source: 1, destination: 1 });
// busNumber index is already created by unique:true on the field

module.exports = mongoose.model('Bus', busSchema);
