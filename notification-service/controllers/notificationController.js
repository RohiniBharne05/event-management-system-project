const Notification = require('../models/Notification');

// @desc    Create a notification (called internally by other services)
// @route   POST /api/notifications
// @access  Internal
const createNotification = async (req, res, next) => {
  try {
    const { userId, type, title, message, eventId } = req.body;
    if (!userId || !type || !title || !message) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const notification = await Notification.create({ userId, type, title, message, eventId });
    console.log(`[Notification Service] Created notification for user ${userId}: ${title}`);
    res.status(201).json({ success: true, notification });
  } catch (err) {
    next(err);
  }
};

// @desc    Get notifications for current user
// @route   GET /api/notifications
// @access  Private
const getUserNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, count: notifications.length, notifications });
  } catch (err) {
    next(err);
  }
};

// @desc    Get unread count
// @route   GET /api/notifications/unread-count
// @access  Private
const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({ userId: req.user.id, read: false });
    res.json({ success: true, count });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, notification });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};

// @desc    Send event-update notifications to all registrants (called by Event Service)
// @route   POST /api/notifications/event-update
// @access  Internal
const notifyEventUpdate = async (req, res, next) => {
  try {
    const { eventId, eventTitle, registeredUserIds } = req.body;
    if (!eventId || !eventTitle) {
      return res.status(400).json({ success: false, message: 'eventId and eventTitle required' });
    }

    const userIds = registeredUserIds || [];
    if (userIds.length > 0) {
      const notifications = userIds.map((uid) => ({
        userId: uid,
        type: 'event_updated',
        title: 'Event Updated',
        message: `The event "${eventTitle}" has been updated. Please check the latest details.`,
        eventId,
      }));
      await Notification.insertMany(notifications);
      console.log(`[Notification Service] Sent ${notifications.length} update notifications for event ${eventId}`);
    }

    res.json({ success: true, message: `Notifications sent to ${userIds.length} users` });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createNotification,
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  notifyEventUpdate,
};
