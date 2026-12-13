const mongoose = require('mongoose');
const Reservation = require('../models/reservation');
const Trip = require('../models/travlr');

// Retrieve reservations for the logged-in customer or all reservations
// when an administrator requests them.
const listReservations = async (req, res) => {
  try {
    const filter =
      req.auth.role === 'admin' && req.query.all === 'true'
        ? {}
        : { user: req.auth._id };

    const reservations = await Reservation.find(filter)
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
      .lean()
      .exec();

    return res.status(200).json(reservations);
  } catch (error) {
    console.error('Could not retrieve reservations:', error.message);

    return res.status(500).json({
      message: 'Reservations could not be retrieved. Check the database connection.'
    });
  }
};


// Create a new reservation for the authenticated customer.
const createReservation = async (req, res) => {
  try {
    // Make sure a trip code was provided.
    if (!req.body.tripCode) {
      return res.status(400).json({
        message: 'A trip code is required to book a reservation.'
      });
    }

    // Validate the number of travelers.
    const travelers = Number(req.body.travelers || 1);

    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      return res.status(400).json({
        message: 'Travelers must be a whole number from 1 to 20.'
      });
    }

    // Find the selected trip in MongoDB.
    const trip = await Trip.findOne({
      code: String(req.body.tripCode).trim()
    }).exec();

    if (!trip) {
      return res.status(404).json({
        message: 'The selected trip could not be found.'
      });
    }

    // Calculate the reservation price on the server.
    const perPerson = Number(
      String(trip.perPerson).replace(/[$,]/g, '')
    );

    // Create and save the reservation.
    const reservation = await Reservation.create({
      user: new mongoose.Types.ObjectId(req.auth._id),
      tripCode: trip.code,
      tripName: trip.name,
      start: trip.start,
      perPerson,
      travelers,
      total: Number((perPerson * travelers).toFixed(2))
    });

    return res.status(201).json(reservation);

  } catch (error) {
    console.error('Could not create reservation:', error.message);

    return res.status(500).json({
      message: 'The reservation could not be created.'
    });
  }
};


// Cancel an existing reservation.
const cancelReservation = async (req, res) => {
  try {
    // Administrators can cancel any reservation.
    // Regular customers can only cancel their own reservations.
    const filter =
      req.auth.role === 'admin'
        ? { _id: req.params.reservationId }
        : {
          _id: req.params.reservationId,
          user: req.auth._id
        };

    const reservation = await Reservation.findOneAndUpdate(
      filter,
      { status: 'Cancelled' },
      { new: true }
    ).exec();

    if (!reservation) {
      return res.status(404).json({
        message: 'Reservation not found.'
      });
    }

    return res.status(200).json(reservation);

  } catch (error) {
    return res.status(400).json({
      message: 'The reservation ID is invalid.'
    });
  }
};


// Retrieve all reservations for the administrative application.
const adminReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({})
      .sort({ createdAt: -1 })
      .populate('user', 'name email')
      .lean()
      .exec();

    return res.status(200).json(reservations);

  } catch (error) {
    return res.status(500).json({
      message: 'Reservations could not be retrieved.'
    });
  }
};


// Retrieve reservation analytics using MongoDB aggregation pipelines.
const adminReservationStats = async (req, res) => {
  try {

    // Prevent the browser from reusing a cached analytics response.
    res.set('Cache-Control', 'no-store');

    // Read the optional date range from the request.
    const { startDate, endDate } = req.query;
    const dateFilter = {};

    if (startDate) {
      dateFilter.start = { $gte: new Date(startDate) };
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setDate(end.getDate() + 1);

      dateFilter.start = {
        ...dateFilter.start,
        $lt: end
      };
    }

    console.log('Date filter received:', req.query, dateFilter);

    // Use a MongoDB aggregation pipeline to calculate
    // overall reservation statistics and statistics for each trip.
    const [result] = await Reservation.aggregate([
      // Apply the selected date range before calculating statistics.
      { $match: dateFilter },

      {
        $facet: {

          // Calculate overall reservation statistics.
          summary: [
            {
              $group: {
                _id: null,

                // Count all reservations.
                totalReservations: {
                  $sum: 1
                },

                // Count reservations that are currently booked.
                bookedReservations: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Booked'] },
                      1,
                      0
                    ]
                  }
                },

                // Count cancelled reservations.
                cancelledReservations: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Cancelled'] },
                      1,
                      0
                    ]
                  }
                },

                // Count travelers from booked reservations only.
                totalTravelers: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Booked'] },
                      { $ifNull: ['$travelers', 0] },
                      0
                    ]
                  }
                },

                // Calculate revenue from booked reservations only.
                totalRevenue: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Booked'] },
                      { $ifNull: ['$total', 0] },
                      0
                    ]
                  }
                }
              }
            },
            {
              // Format the overall statistics returned by MongoDB.
              $project: {
                _id: 0,
                totalReservations: 1,
                bookedReservations: 1,
                cancelledReservations: 1,
                totalTravelers: 1,
                totalRevenue: 1
              }
            }
          ],

          // Calculate reservation statistics separately for each trip.
          tripBreakdown: [
            {
              // Group reservations using their trip code and trip name.
              $group: {
                _id: {
                  tripCode: '$tripCode',
                  tripName: '$tripName'
                },

                // Count all reservations for this trip.
                totalReservations: {
                  $sum: 1
                },

                // Count booked reservations for this trip.
                bookedReservations: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Booked'] },
                      1,
                      0
                    ]
                  }
                },

                // Count cancelled reservations for this trip.
                cancelledReservations: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Cancelled'] },
                      1,
                      0
                    ]
                  }
                },

                // Add travelers from booked reservations only.
                travelers: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Booked'] },
                      { $ifNull: ['$travelers', 0] },
                      0
                    ]
                  }
                },

                // Calculate revenue from booked reservations only.
                revenue: {
                  $sum: {
                    $cond: [
                      { $eq: ['$status', 'Booked'] },
                      { $ifNull: ['$total', 0] },
                      0
                    ]
                  }
                }
              }
            },

            // Sort trips by the number of reservations, highest first.
            {
              $sort: {
                totalReservations: -1
              }
            },

            // Format the trip statistics returned by MongoDB.
            {
              $project: {
                _id: 0,
                tripCode: '$_id.tripCode',
                tripName: '$_id.tripName',
                totalReservations: 1,
                bookedReservations: 1,
                cancelledReservations: 1,
                travelers: 1,
                revenue: 1
              }
            }
          ]
        }
      }
    ]);

    // Store the aggregation results.
    const statistics = result || {};

    // Return the overall statistics and trip-by-trip breakdown.
    // Default values are provided if the database has no reservations.
    return res.status(200).json({
      summary: statistics.summary?.[0] || {
        totalReservations: 0,
        bookedReservations: 0,
        cancelledReservations: 0,
        totalTravelers: 0,
        totalRevenue: 0
      },

      tripBreakdown: statistics.tripBreakdown || []
    });

  } catch (error) {
    console.error(
      'Could not retrieve reservation statistics:',
      error.message
    );

    return res.status(500).json({
      message: 'Reservation statistics could not be retrieved.'
    });
  }
};


// Export the reservation controller functions for use in API routes.
module.exports = {
  listReservations,
  createReservation,
  cancelReservation,
  adminReservations,
  adminReservationStats
};