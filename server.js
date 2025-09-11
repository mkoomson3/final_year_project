// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load env variables ASAP
dotenv.config();

// Import after env is loaded
const { testConnection } = require('./config/supabase');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// ===== Env Validation =====
const requiredEnvVars = [
  'JWT_SECRET',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY'
];

const missingEnvVars = requiredEnvVars.filter((k) => !process.env[k]);
if (missingEnvVars.length) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  process.exit(1);
}

// ===== App Init =====
const app = express();

// Trust proxy (needed if behind Nginx/Heroku/etc for secure cookies)
app.set('trust proxy', 1);

// ===== Core Middleware =====
// Increased limits for image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// CORS: allow local dev + optional CLIENT_URL
const allowedOrigins = [
  'http://localhost:3000',
].concat(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []);

app.use(
  cors({
    origin: true, // Allow all origins temporarily for debugging
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept'],
  })
);

// Handle preflight requests
app.options('*', cors());

// ===== Static Assets =====
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// ===== Root Route =====
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Fashion E-commerce API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      corsTest: '/api/cors-test',
      users: '/api/users',
      products: '/api/products',
      orders: '/api/orders',
      seller: '/api/seller',
      admin: '/api/admin',
      payments: '/api/payments',
      ai: '/api/ai',
      tryon: '/api/tryon'
    },
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ===== Routes =====
const userRoutes = require('./src/routes/userRoutes');
const productRoutes = require('./src/routes/productRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const sellerRoutes = require('./src/routes/sellerRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const paystackRoutes = require('./src/routes/paystackRoutes');
const aiRoutes = require('./src/routes/aiRoutes');
const tryOnRoutes = require('./src/routes/tryOnRoutes');
const chatRoutes = require('./src/routes/chatRoutes');

// Health check (handy for uptime pings / container orchestrators)
app.get('/api/health', (req, res) =>
  res.json({
    status: 'ok',
    env: process.env.NODE_ENV || 'development',
    time: new Date().toISOString(),
  })
);

// CORS Debug endpoint
app.get('/api/cors-test', (req, res) => {
  res.json({
    message: 'CORS is working',
    origin: req.headers.origin,
    method: req.method,
    headers: req.headers,
    timestamp: new Date().toISOString()
  });
});

// Simple payment test endpoint
app.post('/api/test-payment', (req, res) => {
  res.json({
    message: 'Payment endpoint accessible',
    body: req.body,
    origin: req.headers.origin,
    timestamp: new Date().toISOString()
  });
});

// Test verification endpoint - removed Flutterwave
app.get('/api/test/verify/:reference', async (req, res) => {
  try {
    const { reference } = req.params;
    console.log('🧪 Test verification for:', reference);
    
    res.json({
      message: 'Test verification endpoint',
      reference,
      note: 'Use /api/payments/verify/:reference for actual Paystack verification'
    });
    
  } catch (error) {
    console.error('❌ Test verification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Mount APIs
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paystackRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/tryon', tryOnRoutes);
app.use('/api/chat', chatRoutes);

// ===== Frontend (Production) =====
if (process.env.NODE_ENV === 'production') {
  const clientBuild = path.join(__dirname, 'client', 'build');
  app.use(express.static(clientBuild));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuild, 'index.html'));
  });
}

// ===== Error Handling (Order matters) =====
app.use(notFound);
app.use(errorHandler);

// ===== Start Server After DB Connect =====
const PORT = process.env.PORT || 3001;
let server;

(async () => {
  try {
    await testConnection(); // Test Supabase connection
    server = app.listen(PORT, () => {
      console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(`🔗 Local:   http://localhost:${PORT}`);
      console.log(`🔗 Network: http://0.0.0.0:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server due to DB connection error:', err.message);
    process.exit(1);
  }
})();

// ===== Graceful Shutdown =====
const shutdown = (signal) => async () => {
  try {
    console.log(`\n${signal} received: closing server...`);
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    // If your connectDB exposes mongoose, close it here:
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
