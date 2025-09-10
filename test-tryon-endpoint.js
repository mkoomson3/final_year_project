// Test script to verify try-on endpoint
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function testTryOnEndpoint() {
  try {
    console.log('🧪 Testing virtual try-on endpoint...');
    
    // Test with a simple JSON payload (simulating camera capture)
    const testPayload = {
      userImage: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', // 1x1 transparent PNG
      dressImage: '1_men.avif' // Assuming this exists in public/images
    };

    const response = await axios.post('http://localhost:5000/api/tryon', testPayload, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000
    });

    console.log('✅ Try-on endpoint response:', response.status);
    console.log('📄 Response data:', response.data);
    
    if (response.data.isDemo) {
      console.log('🎭 Demo mode activated - API fallback working');
    }
    
  } catch (error) {
    console.error('❌ Try-on endpoint test failed:');
    console.error('Status:', error.response?.status);
    console.error('Message:', error.message);
    console.error('Response:', error.response?.data);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('🔌 Connection refused - backend server not running on port 5000');
    }
  }
}

// Test health endpoint first
async function testHealthEndpoint() {
  try {
    console.log('🏥 Testing health endpoint...');
    const response = await axios.get('http://localhost:5000/api/health');
    console.log('✅ Health check passed:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting virtual try-on diagnostics...\n');
  
  const healthOk = await testHealthEndpoint();
  if (healthOk) {
    await testTryOnEndpoint();
  } else {
    console.log('❌ Backend server not responding - please start server first');
  }
}

runTests();
