// routes/paymentRoutes.js

const express = require('express');
const router = express.Router();

// Import controllers
const {
  createPayPalOrder,
  capturePayPalPayment,
  initiateBankTransfer,
  verifyBankTransfer,
  initiateMoMoPayment,
  verifyMoMoPayment,
} = require('../controllers/paymentController');

// Import middleware
const { protect } = require('../middleware/authMiddleware');

// =======================
// ✅ PayPal Routes
// =======================

// Create a PayPal order
router.post('/paypal/create', protect, async (req, res, next) => {
  try {
    if (!req.body.amount) {
      return res.status(400).json({ message: 'Amount is required' });
    }
    await createPayPalOrder(req, res);
  } catch (error) {
    console.error('PayPal Create Order Error:', error.message);
    next(error);
  }
});

// Capture PayPal payment
router.post('/paypal/capture/:orderId', protect, async (req, res, next) => {
  try {
    if (!req.params.orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }
    await capturePayPalPayment(req, res);
  } catch (error) {
    console.error('PayPal Capture Error:', error.message);
    next(error);
  }
});

// =======================
// ✅ Bank Transfer Routes
// =======================

// Initiate bank transfer
router.post('/bank/initiate', protect, async (req, res, next) => {
  try {
    if (!req.body.amount || !req.body.accountNumber) {
      return res.status(400).json({ message: 'Amount and account number are required' });
    }
    await initiateBankTransfer(req, res);
  } catch (error) {
    console.error('Bank Transfer Initiate Error:', error.message);
    next(error);
  }
});

// Verify bank transfer
router.get('/bank/verify/:reference', protect, async (req, res, next) => {
  try {
    if (!req.params.reference) {
      return res.status(400).json({ message: 'Reference is required' });
    }
    await verifyBankTransfer(req, res);
  } catch (error) {
    console.error('Bank Transfer Verify Error:', error.message);
    next(error);
  }
});

// =======================
// ✅ Mobile Money Routes
// =======================

// Initiate MoMo payment
router.post('/momo/initiate', protect, async (req, res, next) => {
  try {
    if (!req.body.amount || !req.body.phoneNumber) {
      return res.status(400).json({ message: 'Amount and phone number are required' });
    }
    await initiateMoMoPayment(req, res);
  } catch (error) {
    console.error('MoMo Initiate Error:', error.message);
    next(error);
  }
});

// Verify MoMo payment
router.get('/momo/verify/:reference', protect, async (req, res, next) => {
  try {
    if (!req.params.reference) {
      return res.status(400).json({ message: 'Reference is required' });
    }
    await verifyMoMoPayment(req, res);
  } catch (error) {
    console.error('MoMo Verify Error:', error.message);
    next(error);
  }
});

module.exports = router;
