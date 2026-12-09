const express = require('express');
const router = express.Router();
const customer = require('../controllers/customer');

router.get('/login', customer.loginPage);
router.get('/terms', (req, res) => res.render('legal', { title: 'Travlr Getaways | Terms of Use', heading: 'Terms of Use', bodyText: 'Travel packages, prices, and dates are provided for planning purposes and may change before booking is confirmed. Creating an account does not guarantee availability. Customers are responsible for entering accurate booking information.', layout: false }));
router.get('/privacy', (req, res) => res.render('legal', { title: 'Travlr Getaways | Privacy Policy', heading: 'Privacy Policy', bodyText: 'Travlr Getaways stores the account information needed to authenticate customers and manage their reservations. Passwords are stored as salted hashes. Account information is available only through authorized application functions.', layout: false }));
router.get('/forgot-password', (req, res) => res.render('legal', { title: 'Travlr Getaways | Password Help', heading: 'Forgot Password?', bodyText: 'Password-reset email delivery is not configured in this coursework application. Contact the site administrator to reset your account access.', layout: false }));
router.post('/login', customer.login);
router.get('/signup', customer.signupPage);
router.post('/signup', customer.signup);
router.post('/logout', customer.logout);
router.get('/reservations', customer.requireLogin, customer.reservationsPage);
router.post('/reservations', customer.requireLogin, customer.bookTrip);
router.post('/reservations/:id/cancel', customer.requireLogin, customer.cancelReservation);
// Added an edit reservation route
router.post('/reservations/:id/edit', customer.requireLogin, customer.editReservation);
module.exports = { router, currentUserFromCookie: customer.currentUserFromCookie };