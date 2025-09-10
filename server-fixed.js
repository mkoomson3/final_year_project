// server-fixed.js - Simplified server to avoid path-to-regexp issues
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Load env variables
dotenv.config();

// Env Validation
const requiredEnvVars = ['JWT_SECRET', 'MONGODB_URI'];
const missingEnvVars = requiredEnvVars.filter((k) => !process.env[k]);
if (missingEnvVars.length) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  process.exit(1);
}

const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Core Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept'],
}));

app.options('*', cors());

// Static Assets
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    env: process.env.NODE_ENV || 'development',
    time: new Date().toISOString(),
  });
});

// Import and mount routes individually to avoid conflicts
try {
  console.log('Loading routes...');
  
  // User routes
  const userRoutes = require('./src/routes/userRoutes');
  app.use('/api/users', userRoutes);
  console.log('✓ User routes loaded');

  // Product routes
  const productRoutes = require('./src/routes/productRoutes');
  app.use('/api/products', productRoutes);
  console.log('✓ Product routes loaded');

  // Order routes
  const orderRoutes = require('./src/routes/orderRoutes');
  app.use('/api/orders', orderRoutes);
  console.log('✓ Order routes loaded');

  // Payment routes
  const paymentRoutes = require('./src/routes/paymentRoutes');
  app.use('/api/payments', paymentRoutes);
  console.log('✓ Payment routes loaded');

  // Try-on routes
  const tryOnRoutes = require('./src/routes/tryOnRoutes');
  app.use('/api/tryon', tryOnRoutes);
  console.log('✓ Try-on routes loaded');

  // AI routes
  const aiRoutes = require('./src/routes/aiRoutes');
  app.use('/api/ai', aiRoutes);
  console.log('✓ AI routes loaded');

  // Admin routes
  const adminRoutes = require('./src/routes/adminRoutes');
  app.use('/api/admin', adminRoutes);
  console.log('✓ Admin routes loaded');

  // Seller routes
  const sellerRoutes = require('./src/routes/sellerRoutes');
  app.use('/api/seller', sellerRoutes);
  console.log('✓ Seller routes loaded');

} catch (error) {
  console.error('❌ Error loading routes:', error.message);
  console.log('Continuing with basic routes only...');
}

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
let server;

(async () => {
  try {
    await connectDB();
    server = app.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(`🔗 Local:   http://localhost:${PORT}`);
      console.log(`🔗 Network: http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
})();

// Graceful Shutdown
const shutdown = (signal) => async () => {
  try {
    console.log(`\n${signal} received: closing server...`);
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    try {
      const mongoose = require('mongoose');
      await mongoose.connection.close(false);
      console.log('🛑 MongoDB connection closed.');
    } catch (_) {}
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
};

process.on('SIGINT', shutdown('SIGINT'));
process.on('SIGTERM', shutdown('SIGTERM'));
