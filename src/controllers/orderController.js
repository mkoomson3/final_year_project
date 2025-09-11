const Order = require('../models/OrderSupabase');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      res.status(400).json({ message: 'No order items' });
      return;
    }

    const orderData = {
      user_id: req.user.id,
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
      total_price: totalPrice,
      status: 'pending'
    };

    const createdOrder = await Order.create(orderData, orderItems);
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ message: 'Error creating order', error: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      // Check if the user owns this order or is an admin
      if (order.user_id === req.user.id || req.user.is_admin) {
        res.json(order);
      } else {
        res.status(403).json({ message: 'Not authorized to view this order' });
      }
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    console.error('Error getting order:', error);
    res.status(500).json({ message: 'Error getting order', error: error.message });
  }
};

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      const updatedOrder = await Order.updatePaymentStatus(req.params.id, {
        is_paid: true,
        paid_at: new Date().toISOString(),
        payment_result: {
          id: req.body.id,
          status: req.body.status,
          update_time: req.body.update_time,
          email_address: req.body.email_address,
        }
      });
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    console.error('Error updating order payment:', error);
    res.status(500).json({ message: 'Error updating order payment', error: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.findByUser(req.user.id);
    res.json(orders);
  } catch (error) {
    console.error('Error getting user orders:', error);
    res.status(500).json({ message: 'Error getting user orders', error: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const orders = await Order.findAll();
    res.json(orders);
  } catch (error) {
    console.error('Error getting all orders:', error);
    res.status(500).json({ message: 'Error getting all orders', error: error.message });
  }
};

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
const updateOrderToDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      const updatedOrder = await Order.updateDeliveryStatus(req.params.id, {
        is_delivered: true,
        delivered_at: new Date().toISOString()
      });
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    console.error('Error updating order delivery:', error);
    res.status(500).json({ message: 'Error updating order delivery', error: error.message });
  }
};

// @desc    Track order by tracking number
// @route   GET /api/orders/track/:trackingNumber
// @access  Public
const trackOrderByTrackingNumber = async (req, res) => {
  try {
    const { trackingNumber } = req.params;
    
    if (!trackingNumber) {
      return res.status(400).json({ 
        success: false, 
        message: 'Tracking number is required' 
      });
    }

    const order = await Order.findByTrackingNumber(trackingNumber);

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found with this tracking number' 
      });
    }

    res.json({
      success: true,
      order: order
    });
  } catch (error) {
    console.error('Error tracking order:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error tracking order', 
      error: error.message 
    });
  }
};

module.exports = {
  createOrder,
  getOrderById,
  updateOrderToPaid,
  getMyOrders,
  getOrders,
  updateOrderToDelivered,
  trackOrderByTrackingNumber,
};