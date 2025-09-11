const express = require('express');
const {
  initializePaystackPayment,
  verifyPaystackPayment,
  handlePaymentCallback,
  getOrderByReference
} = require('../controllers/paystackController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// === PAYSTACK PAYMENT ROUTES ===

// Initialize Paystack payment
router.post('/initialize', protect, async (req, res, next) => {
  try {
    await initializePaystackPayment(req, res);
  } catch (error) {
    console.error('Payment Initialize Error:', error.message);
    next(error);
  }
});

// Verify Paystack payment
router.get('/verify/:reference', async (req, res, next) => {
  try {
    await verifyPaystackPayment(req, res);
  } catch (error) {
    console.error('Payment Verify Error:', error.message);
    next(error);
  }
});

// Payment callback (redirect URL)
router.get('/callback', async (req, res, next) => {
  try {
    await handlePaymentCallback(req, res);
  } catch (error) {
    console.error('Payment Callback Error:', error.message);
    next(error);
  }
});

// Get order by reference
router.get('/order/:reference', protect, async (req, res, next) => {
  try {
    await getOrderByReference(req, res);
  } catch (error) {
    console.error('Get Order Error:', error.message);
    next(error);
  }
});

module.exports = router;
