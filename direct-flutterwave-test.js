const https = require('https');
require('dotenv').config();

async function testFlutterwaveDirectly() {
  console.log('🧪 Testing Flutterwave API directly...');
  
  // Check environment
  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
  console.log(`🔑 Secret Key: ${secretKey ? secretKey.substring(0, 20) + '...' : 'Missing'}`);
  
  if (!secretKey) {
    console.log('❌ FLUTTERWAVE_SECRET_KEY not found');
    return;
  }

  const testPayload = {
    tx_ref: `TEST-${Date.now()}`,
    amount: 10,
    currency: 'GHS',
    email: 'test@example.com',
    phone_number: '+233241234567',
    fullname: 'Test Customer',
    network: 'MTN'
  };

  const postData = JSON.stringify(testPayload);
  
  const options = {
    hostname: 'api.flutterwave.com',
    port: 443,
    path: '/v3/charges?type=mobile_money_ghana',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  console.log('📤 Request URL:', `https://${options.hostname}${options.path}`);
  console.log('📋 Payload:', testPayload);

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      
      console.log(`📊 Status: ${res.statusCode}`);
      console.log(`📋 Headers:`, res.headers);
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log('📥 Raw Response:', data);
        try {
          const response = JSON.parse(data);
          console.log('✅ Parsed Response:', response);
          resolve(response);
        } catch (error) {
          console.log('❌ JSON Parse Error:', error.message);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Request Error:', error.message);
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

// Run test
testFlutterwaveDirectly()
  .then(result => {
    console.log('\n🎯 Test Result:', result.status === 'success' ? '✅ SUCCESS' : '❌ FAILED');
    if (result.status === 'success') {
      console.log(`📱 Transaction Ref: ${result.data?.tx_ref}`);
      console.log(`🔗 Flutterwave Ref: ${result.data?.flw_ref}`);
    } else {
      console.log(`❌ Error: ${result.message}`);
    }
  })
  .catch(error => {
    console.log('\n💥 Test Failed:', error.message);
  });
