// Node test for Glam AI try-on endpoint using JSON payload and X-API-Key header
const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

async function testGlamTryOn() {
  const apiKey = process.env.GLAM_AI_API_KEY;
  const url = process.env.GLAM_AI_TRYON_URL || 'https://api.glam.ai/api/v1/tryon';

  if (!apiKey) {
    console.error('❌ GLAM_AI_API_KEY not set in .env');
    process.exit(1);
  }

  console.log('📡 Testing Glam try-on endpoint...');
  console.log('Endpoint:', url);
  console.log('API key present:', apiKey ? 'yes' : 'no');

  const payload = {
    mask_type: 'overall',
    media_url: 'https://static.getglam.app/api_service/target.jpg',
    garment_url: 'https://static.getglam.app/api_service/garment.jpg'
  };

  try {
    const res = await axios.post(url, payload, {
      headers: {
        'X-API-Key': apiKey,
        'accept': 'application/json',
        'content-type': 'application/json',
      },
      timeout: 30000,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    console.log('✅ Success:', res.status, res.statusText);
    console.log('📄 Response data:', res.data);
  } catch (error) {
    console.error('❌ Request failed');
    console.error('Status:', error.response?.status);
    console.error('StatusText:', error.response?.statusText);
    console.error('Message:', error.message);
    console.error('Response data:', error.response?.data);
    console.error('\nHints:');
    console.error('- Ensure GLAM_AI_API_KEY in .env is the full unmasked value (no asterisks)');
    console.error('- Ensure there are no leading/trailing spaces or hidden characters');
    console.error('- Confirm your account has access/credits and the key is active (not revoked)');
    console.error('- Endpoint should be https://api.glam.ai/api/v1/tryon');
  }
}

if (require.main === module) {
  testGlamTryOn();
}
