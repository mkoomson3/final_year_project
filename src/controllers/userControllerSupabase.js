const User = require('../models/UserSupabase');
const { supabase } = require('../../config/supabase');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    console.log('Login attempt:', { email, role }); // Debug log

    const user = await User.findByEmail(email);
    console.log('User found:', user ? 'Yes' : 'No'); // Debug log

    if (user) {
      const isMatch = await user.comparePassword(password);
      console.log('Password match:', isMatch); // Debug log
      
      if (isMatch) {
        // Check if the user is trying to login as a seller but is not a seller
        if (role === 'seller' && user.role !== 'seller') {
          res.status(401).json({ message: 'This account is not registered as a seller' });
          return;
        }

        // Update last login
        await user.update({ last_login: new Date().toISOString() });

        res.json({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isAdmin: user.is_admin,
          token: generateToken(user.id),
        });
      } else {
        res.status(401).json({ message: 'Invalid email or password' });
      }
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role = 'buyer' } = req.body;

    // Check if user already exists
    const userExists = await User.findByEmail(email);

    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    // Create user data
    const userData = {
      name,
      email,
      password, // Will be hashed in the User.create method
      role,
      is_admin: role === 'admin'
    };

    // Create user
    const user = await User.create(userData);

    if (user) {
      res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isAdmin: user.is_admin,
        token: generateToken(user.id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      res.json(user.toJSON()); // Remove password from response
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      const updateData = {};
      
      // Only update provided fields
      if (req.body.name) updateData.name = req.body.name;
      if (req.body.email) updateData.email = req.body.email;
      if (req.body.phone) updateData.phone = req.body.phone;
      if (req.body.date_of_birth) updateData.date_of_birth = req.body.date_of_birth;
      if (req.body.gender) updateData.gender = req.body.gender;
      if (req.body.profile_picture) updateData.profile_picture = req.body.profile_picture;
      
      // Address fields
      if (req.body.address_street) updateData.address_street = req.body.address_street;
      if (req.body.address_city) updateData.address_city = req.body.address_city;
      if (req.body.address_state) updateData.address_state = req.body.address_state;
      if (req.body.address_postal_code) updateData.address_postal_code = req.body.address_postal_code;
      if (req.body.address_country) updateData.address_country = req.body.address_country;
      
      // Preferences
      if (req.body.style_preferences) updateData.style_preferences = req.body.style_preferences;
      if (req.body.favorite_colors) updateData.favorite_colors = req.body.favorite_colors;
      if (req.body.preferred_brands) updateData.preferred_brands = req.body.preferred_brands;
      if (req.body.size_chart) updateData.size_chart = req.body.size_chart;

      // Handle password update
      if (req.body.password) {
        updateData.password = req.body.password; // Will be hashed in update method
      }

      const updatedUser = await user.update(updateData);

      res.json({
        success: true,
        message: 'Profile updated successfully',
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          isAdmin: updatedUser.is_admin,
          phone: updatedUser.phone,
          dateOfBirth: updatedUser.date_of_birth,
          gender: updatedUser.gender,
          profilePicture: updatedUser.profile_picture,
          address: {
            street: updatedUser.address_street,
            city: updatedUser.address_city,
            state: updatedUser.address_state,
            postalCode: updatedUser.address_postal_code,
            country: updatedUser.address_country
          },
          preferences: {
            styles: updatedUser.style_preferences,
            colors: updatedUser.favorite_colors,
            brands: updatedUser.preferred_brands,
            sizeChart: updatedUser.size_chart
          },
          token: generateToken(updatedUser.id),
        }
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const filters = {};

    // Apply filters
    if (req.query.role) filters.role = req.query.role;
    if (req.query.is_verified !== undefined) filters.is_verified = req.query.is_verified === 'true';

    const result = await User.findAll(page, limit, filters);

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
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      await user.delete();
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user by ID (Admin only)
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      res.json(user.toJSON());
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user (Admin only)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      const updateData = {};
      
      // Admin can update any field
      Object.keys(req.body).forEach(key => {
        if (req.body[key] !== undefined) {
          updateData[key] = req.body[key];
        }
      });

      const updatedUser = await user.update(updateData);
      res.json(updatedUser.toJSON());
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user orders
// @route   GET /api/users/orders
// @access  Private
const getUserOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const result = await user.getOrders(page, limit);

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
    console.error('Get user orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user cart
// @route   GET /api/users/cart
// @access  Private
const getUserCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const cartItems = await user.getCartItems();
    res.json({ cart: cartItems });
  } catch (error) {
    console.error('Get user cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user's saved addresses
// @route   GET /api/users/addresses
// @access  Private
const getUserAddresses = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('user_addresses')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      addresses: data
    });
  } catch (error) {
    console.error('Get user addresses error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Add new address
// @route   POST /api/users/addresses
// @access  Private
const addUserAddress = async (req, res) => {
  try {
    const addressData = {
      user_id: req.user.id,
      label: req.body.label,
      full_name: req.body.fullName,
      address: req.body.address,
      city: req.body.city,
      state: req.body.state,
      postal_code: req.body.postalCode,
      country: req.body.country,
      phone: req.body.phone
    };

    const { data, error } = await supabase
      .from('user_addresses')
      .insert([addressData])
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      address: data,
      message: 'Address added successfully'
    });
  } catch (error) {
    console.error('Add user address error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Delete user address
// @route   DELETE /api/users/addresses/:id
// @access  Private
const deleteUserAddress = async (req, res) => {
  try {
    const { error } = await supabase
      .from('user_addresses')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id); // Ensure user can only delete their own addresses

    if (error) throw error;

    res.json({
      success: true,
      message: 'Address deleted successfully'
    });
  } catch (error) {
    console.error('Delete user address error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

module.exports = {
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
};
