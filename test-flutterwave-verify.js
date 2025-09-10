const https = require('https');
require('dotenv').config();

async function testFlutterwaveVerification(txRef) {
  console.log(`🔍 Testing Flutterwave verification for: ${txRef}`);
  
  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!secretKey) {
    console.log('❌ FLUTTERWAVE_SECRET_KEY not found');
    return;
  }

  const options = {
    hostname: 'api.flutterwave.com',
    port: 443,
    path: `/v3/transactions/verify_by_reference?tx_ref=${txRef}`,
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${secretKey}`,
      'Content-Type': 'application/json'
    }
  };

  console.log('📤 Request URL:', `https://${options.hostname}${options.path}`);

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      
      console.log(`📊 Status: ${res.statusCode}`);
      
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

    req.end();
  });
}

// Test the current payment reference
const txRef = 'MOMO-1757238415079-r4horsu99';
testFlutterwaveVerification(txRef)
  .then(result => {
    console.log('\n🎯 Verification Result:');
    if (result.status === 'success') {
      console.log('✅ Transaction found!');
      console.log(`📱 Status: ${result.data?.status}`);
      console.log(`💰 Amount: ${result.data?.amount} ${result.data?.currency}`);
      console.log(`📞 Phone: ${result.data?.customer?.phone_number}`);
    } else {
      console.log(`❌ ${result.message}`);
    }
  })
  .catch(error => {
    console.log('\n💥 Verification Failed:', error.message);
  });
