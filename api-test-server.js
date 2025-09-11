// API Test Server with Supabase
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Import Supabase models
const User = require('./src/models/UserSupabase');
const Product = require('./src/models/ProductSupabase');
const Order = require('./src/models/OrderSupabase');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// Auth middleware
const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Routes

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Fashion E-commerce API with Supabase',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register'
      },
      users: {
        profile: 'GET /api/users/profile',
        updateProfile: 'PUT /api/users/profile',
        list: 'GET /api/users'
      },
      products: {
        list: 'GET /api/products',
        details: 'GET /api/products/:id',
        create: 'POST /api/products',
        search: 'GET /api/products/search'
      },
      orders: {
        list: 'GET /api/orders',
        create: 'POST /api/orders',
        details: 'GET /api/orders/:id'
      }
    },
    timestamp: new Date().toISOString()
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: 'supabase',
    timestamp: new Date().toISOString()
  });
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role = 'buyer' } = req.body;

    // Check if user exists
    const userExists = await User.findByEmail(email);
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({ name, email, password, role });

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Update last login
    await user.update({ last_login: new Date().toISOString() });

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// User routes
app.get('/api/users/profile', protect, async (req, res) => {
  try {
    res.json(req.user.toJSON());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/users/profile', protect, async (req, res) => {
  try {
    const updatedUser = await req.user.update(req.body);
    res.json(updatedUser.toJSON());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/users', protect, async (req, res) => {
  try {
    // Only admin can list users
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const result = await User.findAll(page, limit);
    res.json({
      users: result.users.map(user => user.toJSON()),
      pagination: {
        current_page: result.page,
        total_pages: result.totalPages,
        total_users: result.total,
        per_page: result.limit
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Product routes
app.get('/api/products', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const filters = {};
    
    // Apply filters from query params
    if (req.query.category) filters.category = req.query.category;
    if (req.query.search) filters.search = req.query.search;
    if (req.query.min_price) filters.min_price = parseFloat(req.query.min_price);
    if (req.query.max_price) filters.max_price = parseFloat(req.query.max_price);

    const result = await Product.findAll(page, limit, filters);
    res.json({
      products: result.products,
      pagination: {
        current_page: result.page,
        total_pages: result.totalPages,
        total_products: result.total,
        per_page: result.limit
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Increment views
    await product.incrementViews();

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/products', protect, async (req, res) => {
  try {
    // Only sellers and admins can create products
    if (!['seller', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const productData = {
      ...req.body,
      seller_id: req.user.id
    };

    const product = await Product.create(productData);
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Order routes
app.get('/api/orders', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    let result;
    if (req.user.role === 'admin') {
      // Admin can see all orders
      result = await Order.findAll(page, limit);
    } else {
      // Users can only see their own orders
      result = await Order.findByUserId(req.user.id, page, limit);
    }

    res.json({
      orders: result.orders,
      pagination: {
        current_page: result.page,
        total_pages: result.totalPages,
        total_orders: result.total,
        per_page: result.limit
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/orders/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Sample data endpoint
app.get('/api/sample-data', async (req, res) => {
  try {
    const usersResult = await User.findAll(1, 5);
    const productsResult = await Product.findAll(1, 5);
    
    res.json({
      message: 'Sample data from Supabase',
      users: usersResult.users.map(user => user.toJSON()),
      products: productsResult.products,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 3001;

// Start server
(async () => {
  try {
    const { testConnection } = require('./config/supabase');
    await testConnection();
    
    app.listen(PORT, () => {
      console.log(`🚀 API Server running on port ${PORT}`);
      console.log(`🔗 Local: http://localhost:${PORT}`);
      console.log(`📋 API Documentation: http://localhost:${PORT}/`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
})();
