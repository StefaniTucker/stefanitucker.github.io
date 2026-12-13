const mongoose = require('mongoose');
const Reservation = require('../models/reservation');
const Trip = require('../models/travlr');

const listReservations = async (req, res) => {
  try {
    const filter = req.auth.role === 'admin' && req.query.all === 'true' ? {} : { user: req.auth._id };
    const reservations = await Reservation.find(filter).sort({ createdAt: -1 }).populate('user', 'name email').lean().exec();
    return res.status(200).json(reservations);
  } catch (error) {
    console.error('Could not retrieve reservations:', error.message);
    return res.status(500).json({ message: 'Reservations could not be retrieved. Check the database connection.' });
  }
};

const createReservation = async (req, res) => {
  try {
    if (!req.body.tripCode) return res.status(400).json({ message: 'A trip code is required to book a reservation.' });
    const travelers = Number(req.body.travelers || 1);
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      return res.status(400).json({ message: 'Travelers must be a whole number from 1 to 20.' });
    }
    const trip = await Trip.findOne({ code: String(req.body.tripCode).trim() }).exec();
    if (!trip) return res.status(404).json({ message: 'The selected trip could not be found.' });
    const perPerson = Number(String(trip.perPerson).replace(/[$,]/g, ''));
    const reservation = await Reservation.create({
      user: new mongoose.Types.ObjectId(req.auth._id),
      tripCode: trip.code,
      tripName: trip.name,
      start: trip.start,
      perPerson,
      travelers,
      total: Number((perPerson * travelers).toFixed(2)),
    });
    return res.status(201).json(reservation);
  } catch (error) {
    console.error('Could not create reservation:', error.message);
    return res.status(500).json({ message: 'The reservation could not be created.' });
  }
};

const cancelReservation = async (req, res) => {
  try {
    const filter = req.auth.role === 'admin'
      ? { _id: req.params.reservationId }
      : { _id: req.params.reservationId, user: req.auth._id };
    const reservation = await Reservation.findOneAndUpdate(filter, { status: 'Cancelled' }, { new: true }).exec();
    if (!reservation) return res.status(404).json({ message: 'Reservation not found.' });
    return res.status(200).json(reservation);
  } catch (error) {
    return res.status(400).json({ message: 'The reservation ID is invalid.' });
  }
};

const adminReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({}).sort({ createdAt: -1 }).populate('user', 'name email').lean().exec();
    return res.status(200).json(reservations);
  } catch (error) {
    return res.status(500).json({ message: 'Reservations could not be retrieved.' });
  }
};

module.exports = { listReservations, createReservation, cancelReservation, adminReservations };
