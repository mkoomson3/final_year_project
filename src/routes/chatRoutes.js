const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// @route   POST /api/chat/message
// @desc    Send message to fashion AI assistant
// @access  Public
router.post('/message', chatController.handleMessage);

// @route   GET /api/chat/tips
// @desc    Get random fashion tips
// @access  Public  
router.get('/tips', chatController.getFashionTips);

module.exports = router;
