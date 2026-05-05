const express = require('express');
const { body } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  updateRegistrationCount,
} = require('../controllers/eventController');

const router = express.Router();

// GET /api/events — public
router.get('/', getEvents);

// GET /api/events/:id — public
router.get('/:id', getEventById);

// POST /api/events — organizer/admin
router.post(
  '/',
  protect,
  authorize('organizer', 'admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('time').notEmpty().withMessage('Time is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  ],
  createEvent
);

// PUT /api/events/:id — organizer/admin
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);

// DELETE /api/events/:id — organizer/admin
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

// PATCH /api/events/:id/registration-count — internal (called by registration service)
router.patch('/:id/registration-count', updateRegistrationCount);

module.exports = router;
