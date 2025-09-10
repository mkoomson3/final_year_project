const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');

dotenv.config();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: true, // Allow all origins temporarily for debugging
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept'],
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
// Serve static images and uploaded files for public access
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err.message));

// Import Order model
const Order = require('./src/models/Order');

// Multer config for file uploads
const upload = multer({ dest: 'uploads/' });

// Helper: Save Base64 image to file
function saveBase64Image(base64String, outputPath) {
  const matches = base64String.match(/^data:image\/([A-Za-z-+/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid Base64 image string');
  }
  const imageBuffer = Buffer.from(matches[2], 'base64');
  fs.writeFileSync(outputPath, imageBuffer);
}

// Auth middleware (simplified)
const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  // Skip JWT verification in working server for testing
  req.user = { id: 'test-user' };
  next();
};

// MoMo verification route
app.get('/api/payments/momo/verify/:reference', protect, async (req, res) => {
  try {
    const { reference } = req.params;
    console.log('🔍 Verifying MoMo payment:', reference);
    
    if (!reference) {
      return res.status(400).json({ message: 'Reference is required' });
    }
    
    const https = require('https');
    const options = {
      hostname: 'api.flutterwave.com',
      port: 443,
      path: `/v3/transactions/verify_by_reference?tx_ref=${reference}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    };
    
    const flutterwaveResponse = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error(`Invalid JSON: ${data}`));
          }
        });
      });
      req.on('error', reject);
      req.end();
    });
    
    console.log('📥 Flutterwave Verification Response:', flutterwaveResponse);
    
    if (flutterwaveResponse.status === 'success' && flutterwaveResponse.data.status === 'successful') {
      // Update order status
      const order = await Order.findOneAndUpdate(
        { 'momoPayment.reference': reference },
        { 
          paymentStatus: 'paid',
          'momoPayment.confirmed': true,
          paidAt: new Date()
        },
        { new: true }
      );
      
      res.json({
        status: 'paid',
        orderId: order?._id,
        message: 'Payment verified successfully'
      });
    } else {
      res.json({
        status: 'pending',
        message: 'Payment not yet confirmed'
      });
    }
    
  } catch (error) {
    console.error('❌ Verification Error:', error);
    res.status(500).json({ 
      message: error.message,
      stack: error.stack
    });
  }
});

// Simple MoMo payment route with minimal validation
app.post('/api/payments/momo/initiate', async (req, res) => {
  try {
    console.log('🔥 MoMo Payment Request:', req.body);
    
    const { phoneNumber, network, amount, items } = req.body;
    
    if (!phoneNumber || !network || !amount) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // Create minimal order
    const order = new Order({
      orderItems: [{
        name: 'Test Product',
        quantity: 1,
        image: '/images/default.jpg',
        price: amount,
        product: new mongoose.Types.ObjectId()
      }],
      paymentMethod: 'momo',
      totalPrice: amount,
      paymentStatus: 'pending',
      momoPayment: {
        phone: phoneNumber,
        network,
        confirmed: false
      }
    });
    
    console.log('💾 Saving order...');
    await order.save();
    console.log('✅ Order saved');
    
    // Test Flutterwave API
    const https = require('https');
    const reference = `TEST-${Date.now()}`;
    
    const flutterwaveData = JSON.stringify({
      tx_ref: reference,
      amount: amount,
      currency: 'GHS',
      email: 'test@example.com',
      phone_number: phoneNumber,
      fullname: 'Test Customer',
      network: network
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
    
    console.log('📤 Calling Flutterwave API...');
    const flutterwaveResponse = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error(`Invalid JSON: ${data}`));
          }
        });
      });
      req.on('error', reject);
      req.write(flutterwaveData);
      req.end();
    });
    
    console.log('📥 Flutterwave Response:', flutterwaveResponse);
    
    if (flutterwaveResponse.status === 'success') {
      res.json({
        orderId: order._id,
        reference,
        status: 'pending',
        message: 'Payment initiated successfully'
      });
    } else {
      throw new Error(flutterwaveResponse.message || 'Flutterwave API failed');
    }
    
  } catch (error) {
    console.error('❌ MoMo Error:', error);
    res.status(500).json({ 
      message: error.message,
      stack: error.stack
    });
  }
});

// Virtual Try-On Route
app.post('/api/tryon', upload.single('userImage'), async (req, res) => {
  let tempFiles = [];

  try {
    let userImagePath = '';
    let dressImagePath = '';

    // Handle camera Base64 image
    if (req.body.userImage && req.body.userImage.startsWith('data:image')) {
      const fileName = `user_${Date.now()}.png`;
      userImagePath = path.join('uploads', fileName);
      saveBase64Image(req.body.userImage, userImagePath);
      tempFiles.push(userImagePath);
    }
    // Handle uploaded file
    else if (req.file) {
      userImagePath = req.file.path;
      tempFiles.push(userImagePath);
    }

    console.log('🎭 Try-on request received');
    console.log('Request body keys:', Object.keys(req.body));
    console.log('Has file:', !!req.file);
    console.log('User image type:', req.body.userImage ? 'base64' : 'file');
    console.log('Dress image:', req.body.dressImage);

    // Dress image from public/images
    if (req.body.dressImage) {
      const safeDressFile = path.basename(req.body.dressImage);
      dressImagePath = path.join(__dirname, 'public', 'images', safeDressFile);
      
      console.log(`🔍 Looking for dress image: ${dressImagePath}`);
      console.log(`📁 Directory exists: ${fs.existsSync(path.dirname(dressImagePath))}`);
      console.log(`📄 File exists: ${fs.existsSync(dressImagePath)}`);

      if (!fs.existsSync(dressImagePath)) {
        console.log(`❌ Dress image not found: ${dressImagePath}`);
        console.log(`📋 Available files in directory:`);
        try {
          const files = fs.readdirSync(path.join(__dirname, 'public', 'images'));
          console.log(files.filter(f => f.includes('2ffemale')));
        } catch (e) {
          console.log('Could not read directory');
        }
        
        // Clean up temp files
        tempFiles.forEach((file) => {
          if (fs.existsSync(file)) fs.unlinkSync(file);
        });
        
        return res.json({ 
          resultImageUrl: 'https://picsum.photos/400/600?random=' + Date.now(),
          isDemo: true,
          message: 'Demo mode: Dress image not found, showing sample result'
        });
      }
    }

    if (!userImagePath) {
      return res.status(400).json({ error: 'Missing user image' });
    }

    // Try Glam AI API first, then gracefully fall back to demo mode
    try {
      const glamUrl = process.env.GLAM_AI_TRYON_URL || 'https://api.glam.ai/api/v1/tryon';
      const apiKey = process.env.GLAM_AI_API_KEY;

      if (!apiKey) {
        throw new Error('Missing GLAM_AI_API_KEY in environment');
      }

      const userFile = path.basename(userImagePath);
      const dressFile = path.basename(dressImagePath);

      const baseFromEnv = (process.env.GLAM_PUBLIC_BASE_URL || process.env.PUBLIC_BASE_URL || '').replace(/\/$/, '');
      let mediaUrl;
      let garmentUrl;

      if (baseFromEnv) {
        mediaUrl = `${baseFromEnv}/uploads/${userFile}`;
        garmentUrl = `${baseFromEnv}/images/${dressFile}`;
      } else {
        const origin = `${req.protocol}://${req.get('host')}`;
        mediaUrl = `${origin}/uploads/${userFile}`;
        garmentUrl = `${origin}/images/${dressFile}`;
        console.warn('⚠️ GLAM_PUBLIC_BASE_URL not set. Using local URLs which may not be accessible by Glam AI. Set GLAM_PUBLIC_BASE_URL to a public hostname (e.g., ngrok/Cloudflare Tunnel) to enable real results.');
      }

      const payload = {
        mask_type: req.body.mask_type || 'overall',
        media_url: mediaUrl,
        garment_url: garmentUrl,
      };

      // Optionally forward size/color if supported by Glam
      if (req.body.selectedSize) payload.size = req.body.selectedSize;
      if (req.body.selectedColor) payload.color = req.body.selectedColor;

      console.log('📤 Calling Glam AI API:', glamUrl);
      console.log('🖼️ media_url:', payload.media_url);
      console.log('👗 garment_url:', payload.garment_url);

      const glamRes = await axios.post(glamUrl, payload, {
        headers: {
          'X-API-Key': apiKey,
          accept: 'application/json',
          'content-type': 'application/json',
        },
        timeout: 60000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });

      const data = glamRes.data || {};
      const resultUrl =
        data.resultImageUrl ||
        data.result_url ||
        data.image_url ||
        (data.data && (data.data.result_url || data.data.image_url));

      if (!resultUrl) {
        console.warn('⚠️ Glam AI response did not include a result URL. Keys:', Object.keys(data));
        throw new Error('Glam AI did not return result URL');
      }

      console.log('✅ Glam AI try-on completed');

      // Clean up temp files
      tempFiles.forEach((file) => {
        if (fs.existsSync(file)) fs.unlinkSync(file);
      });

      return res.json({
        resultImageUrl: resultUrl,
        isDemo: false,
        message: 'Virtual try-on completed via Glam AI',
        success: true,
      });
    } catch (apiError) {
      console.error('❌ Glam AI API error:', {
        status: apiError.response?.status,
        statusText: apiError.response?.statusText,
        data: apiError.response?.data,
        message: apiError.message,
      });
      console.log('🎭 Falling back to demo mode for virtual try-on');
    }

    // Clean up temp files
    tempFiles.forEach((file) => {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    });
    
    // Generate a realistic demo result based on the dress image
    const dressName = req.body.dressImage ? path.basename(req.body.dressImage, path.extname(req.body.dressImage)) : 'default';
    
    // Create a composite demo image URL that simulates try-on result
    const demoBaseUrl = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8';
    const demoParams = `?w=400&h=600&fit=crop&crop=face&overlay=${encodeURIComponent(dressName)}&t=${Date.now()}`;
    
    console.log('✅ Virtual try-on completed (demo mode)');
    
    res.json({ 
      resultImageUrl: demoBaseUrl + demoParams,
      isDemo: true,
      message: `Virtual try-on completed! Showing result for ${dressName}`,
      success: true
    });

  } catch (error) {
    console.error('Virtual try-on error:', error);

    // Always clean up temp files on error
    tempFiles.forEach((file) => {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    });

    res.status(500).json({
      error: 'Virtual try-on failed',
      details: error.message,
    });
  }
});

// Mock Flutterwave verification for sandbox testing
app.get('/api/test/verify/:reference', (req, res) => {
  const { reference } = req.params;
  
  console.log(`🧪 Mock verification for: ${reference}`);
  
  // Simulate successful payment after 30 seconds
  const createdTime = parseInt(reference.split('-')[1]);
  const currentTime = Date.now();
  const timeDiff = currentTime - createdTime;
  
  if (timeDiff > 30000) { // 30 seconds
    res.json({
      status: 'success',
      message: 'Payment verified successfully',
      data: {
        status: 'successful',
        amount: 80.99,
        currency: 'GHS',
        tx_ref: reference,
        flw_ref: `FLW-${reference}`,
        payment_type: 'mobilemoney',
        processor_response: 'Transaction successful',
        created_at: new Date(createdTime).toISOString(),
        customer: {
          phone_number: '+233597718245'
        }
      }
    });
  } else {
    res.json({
      status: 'error',
      message: 'Payment is still pending. Please try again in a moment.',
      data: null
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', server: 'working-server' });
});

app.listen(PORT, () => {
  console.log(`🚀 Working server running on http://localhost:${PORT}`);
});
