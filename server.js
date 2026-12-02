const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Existing Mongoose models
const Exercise = require('./models/Exercise');
const Food = require('./models/Food');
const User = require('./models/User');
const { HealthSystem, Recommendation, Interaction } = require('./models/Other');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGINS ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000,http://localhost:5173'))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  }
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    mongoConnected: mongoose.connection.readyState === 1
  });
});

// Mount REST API routes
const { router: userRoutes } = require('./routes/userRoutes');
const healthSystemRoutes = require('./routes/healthSystemRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const interactionRoutes = require('./routes/interactionRoutes');
const authRoutes = require('./routes/authRoutes');
const { router: historyRoutes } = require('./routes/historyRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/health-systems', healthSystemRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/history', historyRoutes);

// Database connection logic
async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required to start the API server.');
  }
  try {
    await mongoose.connect(uri);
    console.log('[INFO] Successfully connected to MongoDB via Mongoose.');
  } catch (err) {
    console.error('[ERROR] MongoDB connection failed:', err.message);
    throw err;
  }
}

// Start server if run directly
if (require.main === module) {
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    console.error('[ERROR] JWT_SECRET must be set in production.');
    process.exitCode = 1;
  } else {
    connectDB()
      .then(() => {
        app.listen(PORT, () => {
          console.log(`[INFO] Server running on port ${PORT}`);
        });
      })
      .catch((err) => {
        console.error('[ERROR] API server startup failed:', err.message);
        process.exitCode = 1;
      });
  }
}

module.exports = { app, connectDB };
