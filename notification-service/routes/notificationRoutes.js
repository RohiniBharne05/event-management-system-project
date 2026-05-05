const express = require('express');
const { protect } = require('../middleware/auth');
const {
  createNotification,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  notifyEventUpdate,
} = require('../controllers/notificationController');

const router = express.Router();

// POST /api/notifications — internal (from other services, no auth needed)
router.post('/', createNotification);

// POST /api/notifications/event-update — internal
router.post('/event-update', notifyEventUpdate);

// GET /api/notifications — get my notifications
router.get('/', protect, getUserNotifications);

// GET /api/notifications/unread-count
router.get('/unread-count', protect, getUnreadCount);

// PUT /api/notifications/read-all
router.put('/read-all', protect, markAllAsRead);

// PUT /api/notifications/:id/read
router.put('/:id/read', protect, markAsRead);

module.exports = router;
