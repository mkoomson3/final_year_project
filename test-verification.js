const axios = require('axios');

// Test the verification endpoint directly
async function testVerification() {
  try {
    // Use the reference from your current payment
    const reference = 'TEST-1725250800000'; // Replace with your actual payment reference
    
    console.log('🔍 Testing verification endpoint...');
    console.log('Reference:', reference);
    
    // Test without auth first
    try {
      const response = await axios.get(`http://localhost:5000/api/payments/momo/verify/${reference}`);
      console.log('✅ Verification response (no auth):', response.data);
    } catch (error) {
      console.log('❌ No auth error:', error.response?.status, error.response?.data?.message);
    }
    
    // Test with mock token
    try {
      const response = await axios.get(`http://localhost:5000/api/payments/momo/verify/${reference}`, {
        headers: { Authorization: 'Bearer mock-token' }
      });
      console.log('✅ Verification response (mock auth):', response.data);
    } catch (error) {
      console.log('❌ Mock auth error:', error.response?.status, error.response?.data?.message);
    }
    
    // Test health endpoint
    try {
      const health = await axios.get('http://localhost:5000/api/health');
      console.log('✅ Server health:', health.data);
    } catch (error) {
      console.log('❌ Server not running or health endpoint missing');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testVerification();
