const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

console.log('🔍 Environment Check:');
console.log(`JWT_SECRET: ${process.env.JWT_SECRET ? 'Configured' : 'Missing'}`);
console.log(`MONGODB_URI: ${process.env.MONGODB_URI ? 'Configured' : 'Missing'}`);
console.log(`FLUTTERWAVE_SECRET_KEY: ${process.env.FLUTTERWAVE_SECRET_KEY ? 'Configured' : 'Missing'}`);

const app = express();
const PORT = 5000;

// Basic middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    message: 'Debug server running',
    environment: {
      jwt: !!process.env.JWT_SECRET,
      mongodb: !!process.env.MONGODB_URI,
      flutterwave: !!process.env.FLUTTERWAVE_SECRET_KEY
    }
  });
});

// Test MoMo route without auth
app.post('/api/test-momo-simple', (req, res) => {
  const { phoneNumber, network, amount } = req.body;
  
  if (!phoneNumber || !network || !amount) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  res.json({
    success: true,
    message: 'MoMo test endpoint working',
    data: { phoneNumber, network, amount }
  });
});

// Start server
try {
  app.listen(PORT, () => {
    console.log(`🚀 Debug server running on http://localhost:${PORT}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📱 Test MoMo: POST http://localhost:${PORT}/api/test-momo-simple`);
  });
} catch (error) {
  console.error('❌ Server startup error:', error);
}
