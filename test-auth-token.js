const axios = require('axios');
require('dotenv').config();

async function testUserAuth() {
  console.log('🔐 Testing User Authentication...');
  
  try {
    // First, try to register/login a test user
    const testUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpass123'
    };
    
    console.log('📝 Attempting to register test user...');
    let authResponse;
    
    try {
      authResponse = await axios.post('http://localhost:5000/api/users/register', testUser);
      console.log('✅ User registered successfully');
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('👤 User already exists, trying login...');
        authResponse = await axios.post('http://localhost:5000/api/users/login', {
          email: testUser.email,
          password: testUser.password
        });
        console.log('✅ User logged in successfully');
      } else {
        throw error;
      }
    }
    
    const token = authResponse.data.token;
    console.log(`🎫 Token received: ${token ? token.substring(0, 20) + '...' : 'None'}`);
    
    // Now test MoMo payment with real token
    console.log('\n📱 Testing MoMo payment with valid token...');
    const momoResponse = await axios.post('http://localhost:5000/api/payments/momo/initiate', {
      items: [{ name: 'Test Product', quantity: 1, price: 10, product: 'test-product-id' }],
      amount: 10,
      phoneNumber: '+233241234567',
      network: 'MTN'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ MoMo Payment Response:', momoResponse.data);
    
  } catch (error) {
    console.log('❌ Error Details:');
    console.log('Status:', error.response?.status);
    console.log('Message:', error.response?.data?.message);
    console.log('Full Response:', error.response?.data);
  }
}

testUserAuth();
