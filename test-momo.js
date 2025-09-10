const https = require('https');
require('dotenv').config();

// Test Flutterwave MoMo API directly
async function testFlutterwaveMoMo() {
  console.log('🧪 Testing Flutterwave MoMo API directly...');
  
  // Check environment
  console.log(`🔑 Flutterwave Key: ${process.env.FLUTTERWAVE_SECRET_KEY ? 'Configured' : 'Missing'}`);
  
  if (!process.env.FLUTTERWAVE_SECRET_KEY) {
    console.log('❌ FLUTTERWAVE_SECRET_KEY not found in environment');
    return;
  }

  const reference = `TEST-${Date.now()}`;
  const testData = JSON.stringify({
    tx_ref: reference,
    amount: 50,
    currency: 'GHS',
    email: 'test@example.com',
    phone_number: '+233241234567',
    fullname: 'Test Customer',
    network: 'MTN'
  });

  const options = {
    hostname: 'api.flutterwave.com',
    port: 443,
    path: '/v3/charges?type=mobile_money_ghana',
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
      'Content-Type': 'application/json'
    }
  };

  console.log('📤 Sending request to:', `${options.hostname}${options.path}`);
  console.log('📋 Payload:', JSON.parse(testData));

  try {
    const response = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        console.log(`📊 Status Code: ${res.statusCode}`);
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(new Error(`Invalid JSON: ${data}`));
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.write(testData);
      req.end();
    });

    console.log('✅ Flutterwave Response:', response);
    
    if (response.status === 'success') {
      console.log('🎉 MoMo payment initiated successfully!');
      console.log(`📱 Reference: ${response.data.tx_ref}`);
      console.log(`🔗 Flutterwave Ref: ${response.data.flw_ref}`);
    } else {
      console.log('❌ Payment failed:', response.message);
    }

  } catch (error) {
    console.error('❌ API Error:', error.message);
  }
}

// Run the test
testFlutterwaveMoMo();
