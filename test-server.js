// Simple test server
require('dotenv').config();

console.log('🔍 Environment Check:');
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? 'Present' : 'Missing');
console.log('SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Present' : 'Missing');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Present' : 'Missing');

const express = require('express');
const { testConnection } = require('./config/supabase');

const app = express();
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Supabase Test Server Running',
    timestamp: new Date().toISOString()
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: 'supabase',
    timestamp: new Date().toISOString()
  });
});

// Test Supabase connection
app.get('/api/test-db', async (req, res) => {
  try {
    const { supabase } = require('./config/supabase');
    const { data, error } = await supabase.from('users').select('count');
    
    if (error && error.code !== '42P01') {
      throw error;
    }
    
    res.json({
      status: 'connected',
      message: 'Supabase connection successful',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

const PORT = process.env.PORT || 3001;

// Start server
(async () => {
  try {
    console.log('🔗 Testing Supabase connection...');
    await testConnection();
    
    app.listen(PORT, () => {
      console.log(`✅ Test server running on port ${PORT}`);
      console.log(`🔗 Local: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
})();
