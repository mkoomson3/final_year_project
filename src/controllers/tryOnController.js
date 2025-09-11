const axios = require('axios');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads (both model and garment images)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 6 * 1024 * 1024, // 6MB limit per file
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPG and PNG images are allowed'));
    }
  }
});

// @desc    Generate virtual try-on
// @route   POST /api/tryon/generate
// @access  Public
const generateTryOn = async (req, res) => {
  try {
    const {
      garment_type = 'Top',
      repaint_hands = false,
      repaint_feet = false,
      repaint_other_garment = true,
      model_type = 'SD_V1',
      webhook
    } = req.body;

    // Check if we have both required files
    if (!req.files || !req.files.image_model_file || !req.files.image_garment_file) {
      return res.status(400).json({
        success: false,
        message: 'Both model image file and garment image file are required'
      });
    }

    const modelFile = req.files.image_model_file[0];
    const garmentFile = req.files.image_garment_file[0];

    // Validate garment_type
    const validGarmentTypes = ['Top', 'Bottom', 'Full body'];
    if (!validGarmentTypes.includes(garment_type)) {
      return res.status(400).json({
        success: false,
        message: 'garment_type must be one of: Top, Bottom, Full body'
      });
    }

    // Validate model_type
    const validModelTypes = ['SD_V1', 'SD_V2', 'SD_V3', 'HD'];
    if (!validModelTypes.includes(model_type)) {
      return res.status(400).json({
        success: false,
        message: 'model_type must be one of: SD_V1, SD_V2, SD_V3, HD'
      });
    }

    // For demo purposes, if API key is the demo key, return mock response
    if (process.env.HUHU_AI_API_KEY === 'demo-key') {
      const mockJobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      return res.json({
        success: true,
        job_id: mockJobId,
        status: 'initiated',
        message: 'Virtual try-on initiated successfully (demo mode)'
      });
    }

    // Prepare the form data for the try-on API
    const FormData = require('form-data');
    const formData = new FormData();

    // Add both image files
    formData.append('image_model_file', modelFile.buffer, {
      filename: modelFile.originalname,
      contentType: modelFile.mimetype
    });

    formData.append('image_garment_file', garmentFile.buffer, {
      filename: garmentFile.originalname,
      contentType: garmentFile.mimetype
    });

    // Add required parameters
    formData.append('garment_type', garment_type);
    
    // Add optional parameters
    formData.append('repaint_hands', repaint_hands.toString());
    formData.append('repaint_feet', repaint_feet.toString());
    formData.append('repaint_other_garment', repaint_other_garment.toString());
    formData.append('model_type', model_type);
    
    if (webhook) {
      formData.append('webhook', webhook);
    }

    // Make request to try-on API
    const tryOnResponse = await axios.post(
      'https://api-service.huhu.ai/tryon/v1',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'x-api-key': process.env.HUHU_AI_API_KEY
        },
        timeout: 30000 // 30 seconds timeout
      }
    );

    if (tryOnResponse.data.status === 'initiated') {
      res.json({
        success: true,
        job_id: tryOnResponse.data.job_id,
        status: tryOnResponse.data.status,
        message: 'Virtual try-on initiated successfully'
      });
    } else {
      throw new Error('Failed to initiate virtual try-on');
    }

  } catch (error) {
    console.error('Virtual try-on error:', error);
    
    // If it's an image format error, provide helpful message
    if (error.response?.data?.message === 'Image or image url is not supported.') {
      return res.status(400).json({
        success: false,
        message: 'Image format not supported. Please use high-quality JPG/PNG images with clear model photos and clean product images.',
        details: 'The huhu.ai API requires specific image formats and quality standards. Try using professional fashion model photos and clean product images on white backgrounds.',
        error: error.response.data.message
      });
    }
    
    if (error.response?.status === 401) {
      return res.status(401).json({
        success: false,
        message: 'Invalid API key for virtual try-on service'
      });
    }
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded. Please try again later.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to generate virtual try-on',
      error: error.response?.data?.message || error.message
    });
  }
};

// @desc    Get try-on status and result
// @route   GET /api/tryon/status/:jobId
// @access  Public
const getTryOnStatus = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required'
      });
    }

    // For demo mode with mock job IDs, simulate completion
    if (process.env.HUHU_AI_API_KEY === 'demo-key' || jobId.startsWith('job_')) {
      return res.json({
        success: true,
        job_id: jobId,
        status: 'completed',
        result: {
          image_url: 'https://via.placeholder.com/512x768.jpg?text=Virtual+Try-On+Result',
          processing_time: '45 seconds'
        },
        message: 'Virtual try-on completed successfully (demo mode)'
      });
    }

    // Check job status with try-on API
    const statusResponse = await axios.get(
      `https://api-service.huhu.ai/requests/v1?job_id=${jobId}`,
      {
        headers: {
          'x-api-key': process.env.HUHU_AI_API_KEY
        },
        timeout: 15000 // 15 seconds timeout
      }
    );

    // Handle the response format from huhu.ai API
    const status = statusResponse.data.status;
    let result = null;
    
    if (status === 'completed' && statusResponse.data.output && statusResponse.data.output.length > 0) {
      result = {
        image_url: statusResponse.data.output[0].image_url
      };
    }

    res.json({
      success: true,
      job_id: jobId,
      status: status,
      result: result,
      message: status === 'completed' ? 'Virtual try-on completed successfully' : 'Status retrieved successfully'
    });

  } catch (error) {
    console.error('Try-on status error:', error);
    
    if (error.response?.status === 404) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded. Please wait before checking status again.',
        retry_after: 30 // Suggest waiting 30 seconds
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to get try-on status',
      error: error.response?.data?.message || error.message
    });
  }
};

// @desc    Generate virtual try-on with URLs
// @route   POST /api/tryon/generate-url
// @access  Public
const generateTryOnURL = async (req, res) => {
  try {
    const {
      image_garment_url,
      image_model_url,
      garment_type = 'Top',
      repaint_hands = false,
      repaint_feet = false,
      repaint_other_garment = true,
      model_type = 'SD_V1',
      webhook
    } = req.body;

    if (!image_garment_url || !image_model_url) {
      return res.status(400).json({
        success: false,
        message: 'Both garment and model image URLs are required'
      });
    }

    // Validate garment_type
    const validGarmentTypes = ['Top', 'Bottom', 'Full body'];
    if (!validGarmentTypes.includes(garment_type)) {
      return res.status(400).json({
        success: false,
        message: 'garment_type must be one of: Top, Bottom, Full body'
      });
    }

    // Validate model_type
    const validModelTypes = ['SD_V1', 'SD_V2', 'SD_V3', 'HD'];
    if (!validModelTypes.includes(model_type)) {
      return res.status(400).json({
        success: false,
        message: 'model_type must be one of: SD_V1, SD_V2, SD_V3, HD'
      });
    }

    // Prepare the JSON payload
    const payload = {
      image_garment_url,
      image_model_url,
      garment_type,
      repaint_hands,
      repaint_feet,
      repaint_other_garment,
      model_type
    };

    if (webhook) {
      payload.webhook = webhook;
    }

    // Make request to try-on API with URLs
    const tryOnResponse = await axios.post(
      'https://api-service.huhu.ai/tryon/v1',
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.HUHU_AI_API_KEY
        },
        timeout: 30000 // 30 seconds timeout
      }
    );

    res.json({
      success: true,
      job_id: tryOnResponse.data.job_id,
      status: tryOnResponse.data.status || 'initiated',
      message: 'Virtual try-on initiated successfully'
    });

  } catch (error) {
    console.error('Virtual try-on URL error:', error);
    
    if (error.response?.status === 401) {
      return res.status(401).json({
        success: false,
        message: 'Invalid API key for virtual try-on service'
      });
    }
    
    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded. Please try again later.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to generate virtual try-on',
      error: error.response?.data?.message || error.message
    });
  }
};

// @desc    Test try-on API connection
// @route   GET /api/tryon/test
// @access  Public
const testTryOnAPI = async (req, res) => {
  try {
    // Test API key validity by making a simple request
    const testData = {
      image_garment_url: 'https://example.com/test.jpg',
      image_model_url: 'https://example.com/test2.jpg',
      garment_type: 'Top'
    };

    const testResponse = await axios.post(
      'https://api-service.huhu.ai/tryon/v1',
      testData,
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.HUHU_AI_API_KEY
        },
        timeout: 10000
      }
    );

    res.json({
      success: true,
      message: 'Try-on API key is valid',
      response: testResponse.data
    });

  } catch (error) {
    console.error('Try-on API test error:', error);
    
    // Check if it's an authentication error vs other errors
    if (error.response?.status === 401 || error.response?.status === 403) {
      return res.status(401).json({
        success: false,
        message: 'Invalid API key for huhu.ai service',
        error: error.response?.data
      });
    }

    // For other errors (like invalid URLs), the API key is probably valid
    if (error.response?.status === 400) {
      return res.json({
        success: true,
        message: 'API key is valid (test URLs caused expected error)',
        api_response: error.response?.data
      });
    }

    res.status(500).json({
      success: false,
      message: 'Try-on API connection failed',
      error: error.response?.data?.message || error.message
    });
  }
};

// @desc    Test try-on with downloaded images (form-data)
// @route   POST /api/tryon/test-download
// @access  Public
const testTryOnWithDownload = async (req, res) => {
  try {
    const {
      garment_image_url,
      model_image_url,
      garment_type = 'Top'
    } = req.body;

    if (!garment_image_url || !model_image_url) {
      return res.status(400).json({
        success: false,
        message: 'Both garment_image_url and model_image_url are required'
      });
    }

    // Download images and convert to form data
    const FormData = require('form-data');
    const formData = new FormData();

    // Download garment image
    const garmentResponse = await axios.get(garment_image_url, { 
      responseType: 'stream',
      timeout: 10000 
    });
    
    // Download model image  
    const modelResponse = await axios.get(model_image_url, { 
      responseType: 'stream',
      timeout: 10000 
    });

    // Add images to form data
    formData.append('image_garment_file', garmentResponse.data, 'garment.jpg');
    formData.append('image_model_file', modelResponse.data, 'model.jpg');
    formData.append('garment_type', garment_type);

    // Make request to huhu.ai with form data
    const tryOnResponse = await axios.post(
      'https://api-service.huhu.ai/tryon/v1',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'x-api-key': process.env.HUHU_AI_API_KEY
        },
        timeout: 30000
      }
    );

    res.json({
      success: true,
      job_id: tryOnResponse.data.job_id,
      status: tryOnResponse.data.status,
      message: 'Virtual try-on initiated successfully with downloaded images'
    });

  } catch (error) {
    console.error('Try-on test download error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to test try-on with downloaded images',
      error: error.response?.data?.message || error.message
    });
  }
};

module.exports = {
  generateTryOn: [upload.fields([
    { name: 'image_model_file', maxCount: 1 },
    { name: 'image_garment_file', maxCount: 1 }
  ]), generateTryOn],
  generateTryOnURL,
  getTryOnStatus,
  testTryOnAPI,
  testTryOnWithDownload: [upload.fields([
    { name: 'image_model_file', maxCount: 1 },
    { name: 'image_garment_file', maxCount: 1 }
  ]), testTryOnWithDownload],
};
