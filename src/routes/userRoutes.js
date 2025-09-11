const express = require('express');
const router = express.Router();
const {
  authUser,
  registerUser,
  getUserProfile,
  updateUserProfile,
  getUsers,
  deleteUser,
  getUserById,
  updateUser,
  getUserOrders,
  getUserCart,
  getUserAddresses,
  addUserAddress,
  deleteUserAddress,
} = require('../controllers/userControllerSupabase');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/login', authUser);
router.post('/', registerUser);

// Protected routes
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

// User orders and cart - these need to come before /:id routes
router.get('/orders', protect, getUserOrders);
router.get('/cart', protect, getUserCart);

// User addresses - these need to come before /:id routes
router.route('/addresses')
  .get(protect, getUserAddresses)
  .post(protect, addUserAddress);

router.delete('/addresses/:id', protect, deleteUserAddress);

// Admin routes
router.route('/')
  .get(protect, getUsers);

// Parametric routes should come last
router.route('/:id')
  .get(protect, getUserById)
  .put(protect, updateUser)
  .delete(protect, deleteUser);

module.exports = router; 