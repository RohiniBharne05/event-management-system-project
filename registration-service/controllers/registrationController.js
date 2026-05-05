const axios = require('axios');
const Registration = require('../models/Registration');

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Private
const registerForEvent = async (req, res, next) => {
  try {
    const { eventId } = req.body;
    const userId = req.user.id;

    if (!eventId) {
      return res.status(400).json({ success: false, message: 'Event ID is required' });
    }

    // Check if already registered
    const existing = await Registration.findOne({ userId, eventId });
    if (existing && existing.status === 'registered') {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }

    // Get event details & check capacity from Event Service
    let event;
    try {
      const eventRes = await axios.get(`${process.env.EVENT_SERVICE_URL}/api/events/${eventId}`);
      event = eventRes.data.event;
    } catch (err) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.status === 'cancelled' || event.status === 'completed') {
      return res.status(400).json({ success: false, message: `Cannot register for a ${event.status} event` });
    }

    // Check capacity
    if (event.registeredCount >= event.capacity) {
      return res.status(400).json({ success: false, message: 'Event is fully booked' });
    }

    // Increment count in Event Service
    try {
      await axios.patch(
        `${process.env.EVENT_SERVICE_URL}/api/events/${eventId}/registration-count`,
        { delta: 1 }
      );
    } catch (err) {
      return res.status(400).json({ success: false, message: err.response?.data?.message || 'Event is at full capacity' });
    }

    // Create or re-activate registration
    let registration;
    if (existing && existing.status === 'cancelled') {
      existing.status = 'registered';
      existing.eventTitle = event.title;
      existing.eventDate = event.date;
      existing.eventLocation = event.location;
      existing.userName = req.user.name;
      existing.userEmail = req.user.email;
      registration = await existing.save();
    } else {
      registration = await Registration.create({
        userId,
        eventId,
        eventTitle: event.title,
        eventDate: event.date,
        eventLocation: event.location,
        userName: req.user.name,
        userEmail: req.user.email,
      });
    }

    // Send notification (fire-and-forget)
    axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/api/notifications`, {
      userId,
      type: 'registration_confirmed',
      title: 'Registration Confirmed!',
      message: `You have successfully registered for "${event.title}" on ${new Date(event.date).toLocaleDateString()}.`,
      eventId,
    }).catch((err) => console.warn('[Registration Service] Notification error:', err.message));

    console.log(`[Registration Service] User ${userId} registered for event ${eventId}`);
    res.status(201).json({ success: true, registration });
  } catch (err) {
    next(err);
  }
};

// @desc    Unregister from an event
// @route   DELETE /api/registrations/:eventId
// @access  Private
const unregisterFromEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const userId = req.user.id;

    const registration = await Registration.findOne({ userId, eventId, status: 'registered' });
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    registration.status = 'cancelled';
    await registration.save();

    // Decrement count in Event Service
    axios.patch(
      `${process.env.EVENT_SERVICE_URL}/api/events/${eventId}/registration-count`,
      { delta: -1 }
    ).catch((err) => console.warn('[Registration Service] Count decrement error:', err.message));

    // Send cancellation notification
    axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/api/notifications`, {
      userId,
      type: 'registration_cancelled',
      title: 'Registration Cancelled',
      message: `Your registration for "${registration.eventTitle}" has been cancelled.`,
      eventId,
    }).catch((err) => console.warn('[Registration Service] Notification error:', err.message));

    console.log(`[Registration Service] User ${userId} unregistered from event ${eventId}`);
    res.json({ success: true, message: 'Successfully unregistered from event' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user's registrations
// @route   GET /api/registrations/user
// @access  Private
const getUserRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      userId: req.user.id,
      status: 'registered',
    }).sort({ createdAt: -1 });

    res.json({ success: true, count: registrations.length, registrations });
  } catch (err) {
    next(err);
  }
};

// @desc    Get registrations for an event
// @route   GET /api/registrations/event/:eventId
// @access  Private
const getEventRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      eventId: req.params.eventId,
      status: 'registered',
    }).sort({ createdAt: -1 });

    res.json({ success: true, count: registrations.length, registrations });
  } catch (err) {
    next(err);
  }
};

// @desc    Check if user is registered for event
// @route   GET /api/registrations/check/:eventId
// @access  Private
const checkRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findOne({
      userId: req.user.id,
      eventId: req.params.eventId,
      status: 'registered',
    });
    res.json({ success: true, isRegistered: !!registration, registration });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerForEvent,
  unregisterFromEvent,
  getUserRegistrations,
  getEventRegistrations,
  checkRegistration,
};
