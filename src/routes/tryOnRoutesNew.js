const express = require('express');
const router = express.Router();
const {
  generateTryOn,
  getTryOnStatus,
  testTryOnAPI,
} = require('../controllers/tryOnController');

// Public routes (no authentication required for try-on)
router.post('/generate', generateTryOn);
router.get('/status/:jobId', getTryOnStatus);
router.get('/test', testTryOnAPI);

module.exports = router;
