const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const paymentSchema = new mongoose.Schema({
  paymentId: {
    type: String,
    unique: true,
    default: () => 'PAY' + uuidv4().replace(/-/g, '').substring(0, 10).toUpperCase(),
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
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  currency: {
    type: String,
    default: 'INR',
  },
  method: {
    type: String,
    enum: ['card', 'upi', 'netbanking', 'wallet', 'cash'],
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed', 'refunded'],
    default: 'pending',
  },
  transactionId: {
    type: String,
    default: () => 'TXN' + Date.now(),
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  refundAmount: {
    type: Number,
    default: 0,
  },
  refundedAt: {
    type: Date,
  },
  paidAt: {
    type: Date,
  },
  cardLast4: {
    type: String,
  },
  upiId: {
    type: String,
  },
}, { timestamps: true });

paymentSchema.index({ user: 1 });
// paymentId index is already created by unique:true on the field
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
