const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    registeredCount: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      enum: ['conference', 'workshop', 'seminar', 'networking', 'concert', 'sports', 'other'],
      default: 'other',
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    organizerId: {
      type: String,
      required: [true, 'Organizer ID is required'],
    },
    organizerName: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

// Index for common queries
eventSchema.index({ date: 1, category: 1, status: 1 });

module.exports = mongoose.model('Event', eventSchema);
