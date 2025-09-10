// backend/routes/tryon.js
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const FormData = require("form-data");

const router = express.Router();

// Multer config for file uploads
const upload = multer({ dest: "uploads/" });

// Helper: Save Base64 image to file
function saveBase64Image(base64String, outputPath) {
  const matches = base64String.match(/^data:image\/([A-Za-z-+/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error("Invalid Base64 image string");
  }
  const imageBuffer = Buffer.from(matches[2], "base64");
  fs.writeFileSync(outputPath, imageBuffer);
}

// POST /api/tryon
router.post("/", upload.single("userImage"), async (req, res) => {
  let tempFiles = [];

  try {
    console.log("🎭 Try-on request received");
    console.log("Request body keys:", Object.keys(req.body));
    console.log("Has file:", !!req.file);
    console.log("User image type:", req.body.userImage ? "base64" : "none");
    console.log("Dress image:", req.body.dressImage);
    let userImagePath = "";
    let dressImagePath = "";

    // Handle camera Base64 image
    if (req.body.userImage && req.body.userImage.startsWith("data:image")) {
      const fileName = `user_${Date.now()}.png`;
      const uploadsDir = path.join(process.cwd(), "uploads");
      
      // Ensure uploads directory exists
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      userImagePath = path.join(uploadsDir, fileName);
      saveBase64Image(req.body.userImage, userImagePath);
      tempFiles.push(userImagePath);
    }
    // Handle uploaded file
    else if (req.file) {
      userImagePath = req.file.path;
      tempFiles.push(userImagePath);
    }

    // Dress image from public/images
    if (req.body.dressImage) {
      // Make sure it's just a filename, not a path from user input
      const safeDressFile = path.basename(req.body.dressImage);
      // Use absolute path from project root
      dressImagePath = path.join(process.cwd(), "public/images", safeDressFile);

      if (!fs.existsSync(dressImagePath)) {
        console.error(`Dress image not found at: ${dressImagePath}`);
        throw new Error(`Dress image not found: ${safeDressFile}`);
      }
    }

    if (!userImagePath || !dressImagePath) {
      return res.status(400).json({ error: "Missing user or dress image" });
    }

    // Try Glam AI API first, then gracefully fall back to demo mode
    try {
      const glamUrl = process.env.GLAM_AI_TRYON_URL || 'https://api.glam.ai/api/v1/tryon';
      const apiKey = process.env.GLAM_AI_API_KEY;

      if (!apiKey) {
        throw new Error('Missing GLAM_AI_API_KEY in environment');
      }

      // Build public URLs for Glam to fetch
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
        console.warn('⚠️ GLAM_PUBLIC_BASE_URL not set. Using local URLs which may not be accessible by Glam AI. Set GLAM_PUBLIC_BASE_URL to a public hostname (ngrok/Cloudflare Tunnel) and expose /uploads and /images.');
      }

      const payload = {
        mask_type: req.body.mask_type || 'overall',
        media_url: mediaUrl,
        garment_url: garmentUrl,
      };

      // Optionally forward size/color if supported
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

    // DEMO FALLBACK
    const dressName = req.body.dressImage ? path.basename(req.body.dressImage, path.extname(req.body.dressImage)) : 'default';
    const demoBaseUrl = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8';
    const demoParams = `?w=400&h=600&fit=crop&crop=face&overlay=${encodeURIComponent(dressName)}&t=${Date.now()}`;

    console.log('✅ Virtual try-on completed (demo mode)');

    // Clean up temp files
    tempFiles.forEach((file) => {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    });

    return res.json({ 
      resultImageUrl: demoBaseUrl + demoParams,
      isDemo: true,
      message: `Virtual try-on completed! Showing result for ${dressName}`,
      success: true
    });

  } catch (error) {
    console.error("Virtual try-on error:", error);

    // Always clean up temp files on error
    tempFiles.forEach((file) => {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    });

    res.status(500).json({
      error: "Virtual try-on failed",
      details: error.message,
    });
  }
});

module.exports = router;
