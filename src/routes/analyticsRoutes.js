const express = require('express');
const router = express.Router();
const {
  getAnalytics,
  getSalesAnalytics,
  getProductPerformance,
  getCustomerAnalytics,
  getInventoryAnalytics,
  exportAnalyticsData
} = require('../controllers/analyticsController');
const { protect, admin } = require('../middleware/authMiddleware');
const { apiLimiter } = require('../middleware/securityMiddleware');

// Apply rate limiting to all analytics routes
router.use(apiLimiter);

// Get overall analytics
router.get('/', protect, admin, getAnalytics);

// Get sales analytics
router.get('/sales', protect, admin, getSalesAnalytics);

// Get product performance
router.get('/products', protect, admin, getProductPerformance);

// Get customer analytics
router.get('/customers', protect, admin, getCustomerAnalytics);

// Get inventory analytics
router.get('/inventory', protect, admin, getInventoryAnalytics);

// Export analytics data
router.get('/export', protect, admin, exportAnalyticsData);

module.exports = router; 