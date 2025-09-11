const axios = require('axios');
require('dotenv').config();

// Test configuration
const BASE_URL = 'http://localhost:3001'; // Updated to match current backend port
const TEST_USER_TOKEN = 'your_test_jwt_token_here'; // Replace with actual test token

// Test data for different networks (Flutterwave)
const testCases = [
  {
    name: 'MTN Mobile Money Test',
    network: 'MTN',
    phoneNumber: '0241234567',
    amount: 50.00,
    expectedProvider: 'MTN'
  },
  {
    name: 'Vodafone Cash Test',
    network: 'Vodafone',
    phoneNumber: '0201234567',
    amount: 75.50,
    expectedProvider: 'VOD'
  },
  {
    name: 'AirtelTigo Money Test',
    network: 'AirtelTigo',
    phoneNumber: '0271234567',
    amount: 100.00,
    expectedProvider: 'ATL'
  }
];

const sampleItems = [
  {
    name: 'Test Product 1',
    price: 25.00,
    quantity: 1
  },
  {
    name: 'Test Product 2',
    price: 25.00,
    quantity: 1
  }
];

// Test MoMo payment initiation
async function testMoMoInitiation(testCase) {
  console.log(`\n🧪 Testing: ${testCase.name}`);
  console.log(`📱 Network: ${testCase.network}`);
  console.log(`📞 Phone: ${testCase.phoneNumber}`);
  console.log(`💰 Amount: GHS ${testCase.amount}`);
  
  try {
    const response = await axios.post(`${BASE_URL}/api/payments/momo/initiate`, {
      phoneNumber: testCase.phoneNumber,
      network: testCase.network,
      amount: testCase.amount,
      items: sampleItems
    }, {
      headers: {
        'Authorization': `Bearer ${TEST_USER_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ Status: ${response.status}`);
    console.log(`📋 Response:`, {
      orderId: response.data.orderId,
      reference: response.data.reference,
      paystackReference: response.data.paystackReference,
      status: response.data.status,
      provider: response.data.momoDetails?.provider,
      environment: response.data.momoDetails?.environment,
      message: response.data.message
    });

    // Verify provider mapping
    if (response.data.momoDetails?.provider === testCase.expectedProvider) {
      console.log(`✅ Provider mapping correct: ${testCase.expectedProvider}`);
    } else {
      console.log(`❌ Provider mapping incorrect. Expected: ${testCase.expectedProvider}, Got: ${response.data.momoDetails?.provider}`);
    }

    return {
      success: true,
      reference: response.data.reference,
      paystackReference: response.data.paystackReference,
      orderId: response.data.orderId
    };

  } catch (error) {
    console.log(`❌ Error: ${error.response?.status || 'Network Error'}`);
    console.log(`📋 Error Details:`, error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
}

// Test MoMo payment verification
async function testMoMoVerification(reference) {
  console.log(`\n🔍 Testing Payment Verification for: ${reference}`);
  
  try {
    const response = await axios.get(`${BASE_URL}/api/payments/momo/verify/${reference}`, {
      headers: {
        'Authorization': `Bearer ${TEST_USER_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ Verification Status: ${response.status}`);
    console.log(`📋 Verification Response:`, {
      orderId: response.data.orderId,
      reference: response.data.reference,
      status: response.data.status,
      amount: response.data.amount,
      currency: response.data.currency,
      channel: response.data.channel,
      gateway_response: response.data.gateway_response,
      environment: response.data.environment
    });

    return { success: true, data: response.data };

  } catch (error) {
    console.log(`❌ Verification Error: ${error.response?.status || 'Network Error'}`);
    console.log(`📋 Error Details:`, error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
}

// Test invalid inputs
async function testInvalidInputs() {
  console.log(`\n🧪 Testing Invalid Inputs`);
  
  const invalidTests = [
    {
      name: 'Invalid Phone Number',
      data: { phoneNumber: '123', network: 'MTN', amount: 50, items: sampleItems }
    },
    {
      name: 'Invalid Network',
      data: { phoneNumber: '0241234567', network: 'InvalidNetwork', amount: 50, items: sampleItems }
    },
    {
      name: 'Amount Too Low',
      data: { phoneNumber: '0241234567', network: 'MTN', amount: 0.5, items: sampleItems }
    },
    {
      name: 'Amount Too High',
      data: { phoneNumber: '0241234567', network: 'MTN', amount: 15000, items: sampleItems }
    },
    {
      name: 'Missing Items',
      data: { phoneNumber: '0241234567', network: 'MTN', amount: 50, items: [] }
    }
  ];

  for (const test of invalidTests) {
    console.log(`\n❌ Testing: ${test.name}`);
    try {
      const response = await axios.post(`${BASE_URL}/api/payments/momo/initiate`, test.data, {
        headers: {
          'Authorization': `Bearer ${TEST_USER_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });
      console.log(`⚠️  Unexpected success: ${response.status}`);
    } catch (error) {
      console.log(`✅ Expected error: ${error.response?.status} - ${error.response?.data?.message}`);
    }
  }
}

// Main test runner
async function runMoMoSandboxTests() {
  console.log('🚀 Starting MoMo Sandbox Tests');
  console.log('=' * 50);
  
  // Check environment
  console.log(`🌍 Environment: ${process.env.MOMO_ENVIRONMENT || 'sandbox'}`);
  console.log(`🔑 Flutterwave Key: ${process.env.FLUTTERWAVE_SECRET_KEY ? 'Configured' : 'Missing'}`);
  
  if (!process.env.FLUTTERWAVE_SECRET_KEY || process.env.FLUTTERWAVE_SECRET_KEY === 'FLWSECK_TEST-your_flutterwave_secret_key_here') {
    console.log('⚠️  Warning: Flutterwave secret key not configured. Tests may fail.');
    console.log('📝 Please update your .env file with real Flutterwave sandbox credentials.');
  }

  // Test valid payments
  const results = [];
  for (const testCase of testCases) {
    const result = await testMoMoInitiation(testCase);
    results.push({ testCase, result });
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Test verification (using first successful payment)
  const successfulPayment = results.find(r => r.result.success);
  if (successfulPayment) {
    await testMoMoVerification(successfulPayment.result.reference);
  }

  // Test invalid inputs
  await testInvalidInputs();

  // Summary
  console.log('\n📊 Test Summary');
  console.log('=' * 30);
  const successful = results.filter(r => r.result.success).length;
  const total = results.length;
  console.log(`✅ Successful: ${successful}/${total}`);
  console.log(`❌ Failed: ${total - successful}/${total}`);
  
  if (successful === total) {
    console.log('🎉 All MoMo sandbox tests passed!');
  } else {
    console.log('⚠️  Some tests failed. Check configuration and try again.');
  }
}

// Export for use in other test files
module.exports = {
  runMoMoSandboxTests,
  testMoMoInitiation,
  testMoMoVerification,
  testInvalidInputs
};

// Run tests if called directly
if (require.main === module) {
  runMoMoSandboxTests().catch(console.error);
}
