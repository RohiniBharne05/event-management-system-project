require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const registrationRoutes = require('./routes/registrationRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Request logger
app.use((req, _res, next) => {
  console.log(`[Registration Service] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/registrations', registrationRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ service: 'registration-service', status: 'ok' }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => {
  console.log(`[Registration Service] Running on http://localhost:${PORT}`);
});
