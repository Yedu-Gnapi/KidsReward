const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initDB } = require('./db');
const authRoutes = require('./routes/auth');
const kidsRoutes = require('./routes/kids');
const tasksRoutes = require('./routes/tasks');
const rewardsRoutes = require('./routes/rewards');
const habitsRoutes = require('./routes/habits');

const app = express();
const PORT = process.env.PORT || 8010;

// Middleware
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    // Allow localhost and any local network IP (192.168.x.x, 10.x.x.x, 172.x.x.x)
    const allowedPatterns = [
      /^http:\/\/localhost(:\d+)?$/,
      /^http:\/\/127\.0\.0\.1(:\d+)?$/,
      /^http:\/\/192\.168\.\d+\.\d+(:\d+)?$/,
      /^http:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/,
      /^http:\/\/172\.(1[6-9]|2\d|3[01])\.\d+\.\d+(:\d+)?$/,
    ];
    const allowed = allowedPatterns.some(pattern => pattern.test(origin));
    if (allowed) return callback(null, true);
    // Also allow the explicitly configured FRONTEND_URL
    if (origin === (process.env.FRONTEND_URL || 'http://localhost:3010')) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/kids', kidsRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/rewards', rewardsRoutes);
app.use('/api/habits', habitsRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', time: new Date() }));

// Start server
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Kids Reward System Backend running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

module.exports = app;
