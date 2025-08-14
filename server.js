import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';

import menuRoutes from './src/routes/menu.js';
import orderRoutes from './src/routes/order.js';
import reportRoutes from './src/routes/reports.js';
import authRoutes from './src/routes/auth.js';
import seedUserRoute from './src/routes/seedUser.js'; // temp seeder

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health
app.get('/', (_req, res) => res.json({ ok: true, name: 'restaurant-pos-backend' }));

// API routes
app.use('/api', menuRoutes);
app.use('/api', orderRoutes);
app.use('/api', reportRoutes);
app.use('/api', authRoutes);

// TEMP: enable seeding route only when ALLOW_SEED=1
if (process.env.ALLOW_SEED === '1') {
  console.warn('⚠️  /api/seed-user is ENABLED (ALLOW_SEED=1). Disable after seeding.');
  app.use('/api', seedUserRoute);
}

// Basic error handler (helpful during setup)
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Server error', message: err?.message });
});

// DB + server
mongoose
  .connect(process.env.MONGO_URI, { dbName: process.env.DB_NAME || 'restaurant_pos' })
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, '0.0.0.0', () => console.log(`API listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
