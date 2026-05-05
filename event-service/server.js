require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const eventRoutes = require('./routes/eventRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[Event Service] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/events', eventRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ service: 'event-service', status: 'ok' }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`[Event Service] Running on http://localhost:${PORT}`);
});
