const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('../../app_api/models/users');
const Trip = require('../../app_api/models/travlr');
const Reservation = require('../../app_api/models/reservation');

const safeReturnTo = (value) => (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/');

const loginPage = (req, res) => res.render('login', {
  title: 'Travlr Getaways | Login',
  activePage: 'login',
  returnTo: safeReturnTo(req.query.returnTo),
  message: req.query.message || '',
  layout: false,
});

const signupPage = (req, res) => res.render('signup', {
  title: 'Travlr Getaways | Sign Up',
  activePage: 'signup',
  returnTo: safeReturnTo(req.query.returnTo),
  message: req.query.message || '',
  layout: false,
});

const setAuthCookie = (res, token) => {
  res.cookie('travlr-token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 1000,
    path: '/',
  });
};

const login = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = req.body.password;
    if (!email || typeof password !== 'string') {
      return res.status(400).render('login', { title: 'Travlr Getaways | Login', activePage: 'login', returnTo: safeReturnTo(req.body.returnTo), message: 'Email and password are required.', layout: false });
    }
    const user = await User.findOne({ email }).exec();
    if (!user || !user.validPassword(password)) {
      return res.status(401).render('login', { title: 'Travlr Getaways | Login', activePage: 'login', returnTo: safeReturnTo(req.body.returnTo), message: 'Email or password was not recognized.', layout: false });
    }
    setAuthCookie(res, user.generateJWT());
    return res.redirect(safeReturnTo(req.body.returnTo));
  } catch (error) {
    return next(error);
  }
};

const signup = async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = req.body.password;
    const confirmPassword = req.body.confirmPassword;
    if (!name || !email || typeof password !== 'string' || !confirmPassword || req.body.termsAccepted !== 'on') {
      return res.status(400).render('signup', { title: 'Travlr Getaways | Sign Up', activePage: 'signup', returnTo: safeReturnTo(req.body.returnTo), message: 'Complete all required fields and accept the Terms of Use and Privacy Policy.', layout: false });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).render('signup', { title: 'Travlr Getaways | Sign Up', activePage: 'signup', returnTo: safeReturnTo(req.body.returnTo), message: 'Enter a valid email address.', layout: false });
    }
    if (password.length < 8) {
      return res.status(400).render('signup', { title: 'Travlr Getaways | Sign Up', activePage: 'signup', returnTo: safeReturnTo(req.body.returnTo), message: 'Password must be at least eight characters.', layout: false });
    }
    if (password !== confirmPassword) {
      return res.status(400).render('signup', { title: 'Travlr Getaways | Sign Up', activePage: 'signup', returnTo: safeReturnTo(req.body.returnTo), message: 'The passwords do not match.', layout: false });
    }
    if (await User.findOne({ email }).exec()) {
      return res.status(409).render('signup', { title: 'Travlr Getaways | Sign Up', activePage: 'signup', returnTo: safeReturnTo(req.body.returnTo), message: 'An account with this email already exists.', layout: false });
    }
    const user = new User({ name, email, role: 'user' });
    user.setPassword(password);
    await user.save();
    setAuthCookie(res, user.generateJWT());
    return res.redirect(safeReturnTo(req.body.returnTo));
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).render('signup', { title: 'Travlr Getaways | Sign Up', activePage: 'signup', returnTo: safeReturnTo(req.body.returnTo), message: 'An account with this email already exists.', layout: false });
    }
    return next(error);
  }
};

const logout = (req, res) => {
  res.clearCookie('travlr-token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' });
  return res.redirect('/');
};

const requireLogin = (req, res, next) => {
  if (!req.currentUser) return res.redirect(`/login?returnTo=${encodeURIComponent(req.originalUrl)}`);
  return next();
};

const reservationsPage = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ user: req.currentUser._id }).sort({ createdAt: -1 }).lean().exec();
    return res.render('reservations', {
      title: 'Travlr Getaways | Reservations',
      activePage: 'reservations',
      currentUser: req.currentUser,
      reservations,
      message: req.query.message || '',
      layout: false,
    });
  } catch (error) {
    return next(error);
  }
};

const bookTrip = async (req, res, next) => {
  try {
    const tripCode = String(req.body.tripCode || '').trim();
    const travelers = Number(req.body.travelers || 1);
    if (!tripCode || !Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      return res.redirect('/travel?message=' + encodeURIComponent('Choose a trip and enter between 1 and 20 travelers.'));
    }
    const trip = await Trip.findOne({ code: tripCode }).exec();
    if (!trip) return res.redirect('/travel?message=' + encodeURIComponent('That trip is no longer available.'));
    const price = Number(String(trip.perPerson).replace(/[$,]/g, ''));
    await Reservation.create({
      user: new mongoose.Types.ObjectId(req.currentUser._id),
      tripCode: trip.code,
      tripName: trip.name,
      start: trip.start,
      perPerson: price,
      travelers,
      total: Number((price * travelers).toFixed(2)),
    });
    return res.redirect('/reservations?message=' + encodeURIComponent('Your reservation request has been saved.'));
  } catch (error) {
    return next(error);
  }
};

const cancelReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findOneAndUpdate(
      { _id: req.params.id, user: req.currentUser._id, status: 'Booked' },
      { status: 'Cancelled' },
      { new: true },
    ).exec();
    const message = reservation ? 'Your reservation has been cancelled.' : 'That reservation could not be cancelled.';
    return res.redirect('/reservations?message=' + encodeURIComponent(message));
  } catch (error) {
    return next(error);
  }
};

const editReservation = async (req, res, next) => {
  try {
    // Get the new traveler count from the form
    const travelers = Number(req.body.travelers);

    // Make sure the traveler count is valid
    if (!Number.isInteger(travelers) || travelers < 1 || travelers > 20) {
      return res.redirect('/reservations?message=' + encodeURIComponent('Enter between 1 and 20 travelers.'));
    }

    // Find a reservation belonging to the logged in customer
    const reservation = await Reservation.findOne({
      _id: req.params.id,
      user: req.currentUser._id,
      status: 'Booked',
    }).exec();

    // Stop if the reservation cannot be found
    if (!reservation) {
      return res.redirect('/reservations?message=' + encodeURIComponent('That reservation could not be updated.'));
    }

    // Update the traveler count and recalculate the total
    reservation.travelers = travelers;
    reservation.total = Number((reservation.perPerson * travelers).toFixed(2));

    // Save the changes to the database
    await reservation.save();

    return res.redirect('/reservations?message=' + encodeURIComponent('Your reservation has been updated.'));

  } catch (error) {
    return next(error);
  }
};

const currentUserFromCookie = (req, res, next) => {
  req.currentUser = null;
  const token = req.cookies && req.cookies['travlr-token'];
  if (token && process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET, { issuer: 'travlr-getaways' });
      req.currentUser = { _id: payload._id, name: payload.name, email: payload.email, role: payload.role };
    } catch (_error) {
      res.clearCookie('travlr-token', { httpOnly: true, sameSite: 'lax', path: '/' });
    }
  }
  res.locals.currentUser = req.currentUser;
  return next();
};

// Export customer controller functions
module.exports = {
  loginPage, signupPage, login, signup, logout, requireLogin,
  reservationsPage, bookTrip, cancelReservation, editReservation, currentUserFromCookie,
};
