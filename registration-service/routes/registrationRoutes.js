const express = require('express');
const { protect } = require('../middleware/auth');
const {
  registerForEvent,
  unregisterFromEvent,
  getUserRegistrations,
  getEventRegistrations,
  checkRegistration,
} = require('../controllers/registrationController');

const router = express.Router();

// POST /api/registrations — register for event
router.post('/', protect, registerForEvent);

// GET /api/registrations/user — get my registrations
router.get('/user', protect, getUserRegistrations);

// GET /api/registrations/check/:eventId — check if registered
router.get('/check/:eventId', protect, checkRegistration);

// GET /api/registrations/event/:eventId — get registrations for an event
router.get('/event/:eventId', protect, getEventRegistrations);

// DELETE /api/registrations/:eventId — unregister
router.delete('/:eventId', protect, unregisterFromEvent);

module.exports = router;
