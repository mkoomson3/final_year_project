const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get seller's products
// @route   GET /api/seller/products
// @access  Private/Seller
const getSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
};

// @desc    Get seller's orders
// @route   GET /api/seller/orders
// @access  Private/Seller
const getSellerOrders = async (req, res) => {
  try {
    // Find orders that contain products from this seller
    const orders = await Order.find({
      'orderItems.product': { $in: await Product.find({ seller: req.user._id }).select('_id') }
    }).populate('user', 'name email');
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/seller/orders/:id/status
// @access  Private/Seller
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Verify that the order contains products from this seller
    const sellerProducts = await Product.find({ seller: req.user._id }).select('_id');
    const orderContainsSellerProducts = order.orderItems.some(item => 
      sellerProducts.some(product => product._id.toString() === item.product.toString())
    );

    if (!orderContainsSellerProducts) {
      return res.status(401).json({ message: 'Not authorized to update this order' });
    }

    order.status = status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: 'Error updating order status', error: error.message });
  }
};

// @desc    Get seller dashboard stats
// @route   GET /api/seller/dashboard
// @access  Private/Seller
const getDashboardStats = async (req, res) => {
  try {
    const sellerProducts = await Product.find({ seller: req.user._id });
    const productIds = sellerProducts.map(product => product._id);

    const orders = await Order.find({
      'orderItems.product': { $in: productIds }
    });

    const totalProducts = sellerProducts.length;
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
    
    // Calculate average rating
    const totalRatings = sellerProducts.reduce((sum, product) => sum + (product.rating || 0), 0);
    const averageRating = totalProducts > 0 ? totalRatings / totalProducts : 0;

    // Get recent orders
    const recentOrders = await Order.find({
      'orderItems.product': { $in: productIds }
    })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email');

    // Get low stock alerts
    const lowStockProducts = sellerProducts.filter(product => product.countInStock < 10);

    res.json({
      stats: {
        totalProducts,
        totalOrders,
        totalRevenue,
        averageRating
      },
      recentOrders,
      lowStockProducts
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
  }
};

module.exports = {
  getSellerProducts,
  getSellerOrders,
  updateOrderStatus,
  getDashboardStats
}; 