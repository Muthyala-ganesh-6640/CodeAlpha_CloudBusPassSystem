const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const ticketSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    unique: true,
    default: () => 'TK' + uuidv4().replace(/-/g, '').substring(0, 10).toUpperCase(),
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  bus: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus',
    required: true,
  },
  ticketType: {
    type: String,
    enum: ['single', 'return', 'pass'],
    default: 'single',
  },
  passType: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annual', null],
    default: null,
  },
  validFrom: {
    type: Date,
    required: true,
  },
  validUntil: {
    type: Date,
    required: true,
  },
  qrCode: {
    type: String,
  },
  status: {
    type: String,
    enum: ['active', 'used', 'expired', 'cancelled'],
    default: 'active',
  },
  isPass: {
    type: Boolean,
    default: false,
  },
  downloadCount: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

ticketSchema.index({ user: 1 });
// ticketId index is already created by unique:true on the field
ticketSchema.index({ validUntil: 1 });

module.exports = mongoose.model('Ticket', ticketSchema);
