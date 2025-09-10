const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err.message));

// Import models
const Order = require('./src/models/Order');
const User = require('./src/models/User');

// Simple auth middleware for testing
const simpleAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  // For testing, create a mock user
  req.user = { _id: 'test-user-id', email: 'test@example.com', name: 'Test User' };
  next();
};

// Test MoMo payment route
app.post('/api/payments/momo/initiate', simpleAuth, async (req, res) => {
  try {
    const { phoneNumber, network, amount, items } = req.body;
    
    console.log('📱 MoMo Payment Request:', { phoneNumber, network, amount });
    
    if (!phoneNumber || !network || !amount) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    if (!process.env.FLUTTERWAVE_SECRET_KEY) {
      return res.status(500).json({ message: 'Flutterwave not configured' });
    }
    
    // Create order
    const order = new Order({
      user: req.user._id,
      orderItems: items || [{ name: 'Test Item', quantity: 1, price: amount }],
      paymentMethod: 'momo',
      totalPrice: amount,
      paymentStatus: 'pending',
      momoPayment: {
        phone: phoneNumber,
        network,
        confirmed: false
      }
    });
    
    await order.save();
    
    res.json({
      success: true,
      orderId: order._id,
      reference: `MOMO-${Date.now()}`,
      message: 'MoMo payment initiated successfully'
    });
    
  } catch (error) {
    console.error('❌ MoMo Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    environment: {
      mongodb: !!process.env.MONGODB_URI,
      flutterwave: !!process.env.FLUTTERWAVE_SECRET_KEY
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Minimal server running on http://localhost:${PORT}`);
  console.log(`🔍 Health: http://localhost:${PORT}/api/health`);
});
