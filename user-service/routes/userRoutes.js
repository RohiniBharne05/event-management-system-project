const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { getProfile, updateProfile, getUserById, getAllUsers } = require('../controllers/userController');

const router = express.Router();

// GET /api/users/profile
router.get('/profile', protect, getProfile);

// PUT /api/users/profile
router.put('/profile', protect, updateProfile);

// GET /api/users — admin only
router.get('/', protect, authorize('admin'), getAllUsers);

// GET /api/users/:id — internal use (no auth required for service-to-service)
router.get('/:id', getUserById);

module.exports = router;
