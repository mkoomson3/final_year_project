const express = require('express');
const router = express.Router();
const {
  createAdmin,
  getAdminStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getProducts,
  updateProduct,
  deleteProduct,
  getOrders,
  updateOrderStatus
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

// Create new admin (only accessible by existing admins)
router.post('/create-admin', protect, admin, createAdmin);

// Admin dashboard statistics
router.get('/stats', protect, admin, getAdminStats);

// User management routes
router.route('/users')
  .get(protect, admin, getUsers);

router.route('/users/:id/role')
  .put(protect, admin, updateUserRole);

router.route('/users/:id')
  .delete(protect, admin, deleteUser);

// Product management routes
router.route('/products')
  .get(protect, admin, getProducts);

router.route('/products/:id')
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

// Order management routes
router.route('/orders')
  .get(protect, admin, getOrders);

router.route('/orders/:id/status')
  .put(protect, admin, updateOrderStatus);

module.exports = router; 