require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const notificationRoutes = require('./routes/notificationRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[Notification Service] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ service: 'notification-service', status: 'ok' }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5004;
app.listen(PORT, () => {
  console.log(`[Notification Service] Running on http://localhost:${PORT}`);
});
