const { validationResult } = require('express-validator');
const axios = require('axios');
const Event = require('../models/Event');

// @desc    Get all events with filters
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res, next) => {
  try {
    const { category, status, search, date, page = 1, limit = 12 } = req.query;
    const query = {};

    if (category && category !== 'all') query.category = category;
    if (status) query.status = status;
    else query.status = { $ne: 'cancelled' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.date = { $gte: start, $lt: end };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: events.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      events,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Private (organizer/admin)
const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { title, description, date, time, location, capacity, category, image, tags } = req.body;

    const event = await Event.create({
      title,
      description,
      date,
      time,
      location,
      capacity,
      category: category || 'other',
      image: image || '',
      tags: tags || [],
      organizerId: req.user.id,
      organizerName: req.user.name,
    });

    console.log(`[Event Service] Event created: ${title} by ${req.user.name}`);
    res.status(201).json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (owner or admin)
const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Only organizer who created it or admin can update
    if (event.organizerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
    }

    const allowedFields = ['title', 'description', 'date', 'time', 'location', 'capacity', 'category', 'status', 'image', 'tags'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) event[field] = req.body[field];
    });

    await event.save();
    console.log(`[Event Service] Event updated: ${event.title}`);

    // Notify registered users of event update via notification service
    try {
      await axios.post(`${process.env.NOTIFICATION_SERVICE_URL}/api/notifications/event-update`, {
        eventId: event._id,
        eventTitle: event.title,
      });
    } catch (notifErr) {
      console.warn('[Event Service] Could not send update notifications:', notifErr.message);
    }

    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (owner or admin)
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
    }

    await event.deleteOne();
    console.log(`[Event Service] Event deleted: ${event.title}`);
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Increment/decrement registered count (called by registration service)
// @route   PATCH /api/events/:id/registration-count
// @access  Internal
const updateRegistrationCount = async (req, res, next) => {
  try {
    const { delta } = req.body; // +1 or -1
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const newCount = event.registeredCount + (delta || 0);
    if (newCount > event.capacity) {
      return res.status(400).json({ success: false, message: 'Event is at full capacity' });
    }
    if (newCount < 0) {
      return res.status(400).json({ success: false, message: 'Count cannot go below zero' });
    }

    event.registeredCount = newCount;
    await event.save();
    res.json({ success: true, registeredCount: event.registeredCount, capacity: event.capacity });
  } catch (err) {
    next(err);
  }
};

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent, updateRegistrationCount };
