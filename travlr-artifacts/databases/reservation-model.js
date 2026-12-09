const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tripCode: { type: String, required: true, trim: true, index: true },
  tripName: { type: String, required: true, trim: true },
  start: { type: Date, required: true },
  perPerson: { type: Number, required: true, min: 0 },
  travelers: { type: Number, required: true, min: 1, max: 20, default: 1 },
  total: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['Booked', 'Cancelled'], default: 'Booked', index: true },
}, { timestamps: true });

// Index for reservation analytics date and status filtering.
reservationSchema.index({ start: 1, status: 1 });

module.exports = mongoose.models.Reservation || mongoose.model('Reservation', reservationSchema);
