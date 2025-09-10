const axios = require('axios');
require('dotenv').config();

async function testMoMoPayment() {
  console.log('🧪 Testing MoMo Payment with Running Server...');
  
  const testPayload = {
    items: [{ name: 'Test Product', quantity: 1, price: 10, product: 'test-id' }],
    amount: 10,
    phoneNumber: '+233241234567',
    network: 'MTN'
  };
  
  // Create a test token (you'll need to replace this with a real token)
  const testToken = 'test-token-123';
  
  try {
    console.log('📤 Sending MoMo payment request...');
    const response = await axios.post('http://localhost:5000/api/payments/momo/initiate', testPayload, {
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Payment Response:', response.data);
    
  } catch (error) {
    console.log('❌ Payment Error Details:');
    console.log('Status:', error.response?.status);
    console.log('Message:', error.response?.data?.message);
    console.log('Full Error:', error.response?.data);
    
    if (error.response?.status === 401) {
      console.log('🔐 Authentication issue - need valid user token');
    } else if (error.response?.status === 500) {
      console.log('🔥 Server error - check backend logs');
    }
  }
}

testMoMoPayment();
