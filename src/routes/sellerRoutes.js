const express = require('express');
const router = express.Router();
const {
  getSellerProducts,
  getSellerOrders,
  updateOrderStatus,
  getDashboardStats
} = require('../controllers/sellerController');
const { protect, seller } = require('../middleware/authMiddleware');

// All routes are protected and require seller role
router.use(protect);
router.use(seller);

// Dashboard routes
router.get('/dashboard', getDashboardStats);

// Product routes
router.get('/products', getSellerProducts);

// Order routes
router.get('/orders', getSellerOrders);
router.put('/orders/:id/status', updateOrderStatus);

module.exports = router; 