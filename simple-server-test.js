const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'E-Commerce Backend Server Running',
    timestamp: new Date().toISOString(),
    environment: {
      mongodb: process.env.MONGODB_URI ? 'Configured' : 'Missing',
      jwt: process.env.JWT_SECRET ? 'Configured' : 'Missing',
      flutterwave: process.env.FLUTTERWAVE_SECRET_KEY ? 'Configured' : 'Missing',
      paypal: process.env.PAYPAL_CLIENT_ID ? 'Configured' : 'Missing'
    }
  });
});

// Test MoMo payment route (simplified)
app.post('/api/test-momo', (req, res) => {
  const { phoneNumber, network, amount } = req.body;
  
  console.log('🧪 Test MoMo Payment Request:', { phoneNumber, network, amount });
  
  if (!phoneNumber || !network || !amount) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Simulate successful response
  res.json({
    success: true,
    message: 'Test MoMo payment would be initiated',
    data: {
      reference: `TEST-${Date.now()}`,
      phone: phoneNumber,
      network,
      amount,
      flutterwaveConfigured: !!process.env.FLUTTERWAVE_SECRET_KEY
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Test server running on port ${PORT}`);
  console.log(`📱 Test MoMo endpoint: http://localhost:${PORT}/api/test-momo`);
  console.log(`🔍 Health check: http://localhost:${PORT}/`);
});
