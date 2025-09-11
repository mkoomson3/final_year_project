const express = require('express');
const router = express.Router();
const {
  generateTryOn,
  generateTryOnURL,
  getTryOnStatus,
  testTryOnAPI,
  testTryOnWithDownload,
} = require('../controllers/tryOnController');

// Public routes (no authentication required for try-on)
router.post('/generate', generateTryOn);
router.post('/generate-url', generateTryOnURL);
router.post('/test-download', testTryOnWithDownload);
router.get('/status/:jobId', getTryOnStatus);
router.get('/test', testTryOnAPI);

module.exports = router;
