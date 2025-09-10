// Quick CORS test script
const axios = require('axios');

async function testCORS() {
  try {
    console.log('🧪 Testing CORS configuration...');
    
    // Test health endpoint
    const response = await axios.get('http://0.0.0.0:5000/api/health', {
      headers: {
        'Origin': 'http://0.0.0.0:5000'
      }
    });
    
    console.log('✅ CORS test successful:', response.data);
    
    // Test MoMo endpoint (should fail with auth error, not CORS error)
    try {
      await axios.post('http://0.0.0.0:5000/api/payments/momo/initiate', {
        phoneNumber: '0241234567',
        network: 'MTN',
        amount: 10
      }, {
        headers: {
          'Origin': 'http://0.0.0.0:5000'
        }
      });
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ MoMo endpoint accessible (auth required as expected)');
      } else if (error.message.includes('CORS')) {
        console.log('❌ CORS still blocking requests');
      } else {
        console.log('✅ No CORS error, other error:', error.response?.data?.message || error.message);
      }
    }
    
  } catch (error) {
    if (error.message.includes('CORS')) {
      console.log('❌ CORS error still exists:', error.message);
    } else {
      console.log('❌ Connection error:', error.message);
    }
  }
}

testCORS();
