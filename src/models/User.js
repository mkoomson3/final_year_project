const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true,
    enum: ['buyer', 'seller', 'admin'],
    default: 'buyer',
    validate: {
      validator: async function(v) {
        // Allow setting admin role if no admin exists yet
        if (v === 'admin') {
          const adminCount = await this.constructor.countDocuments({ role: 'admin' });
          return adminCount === 0 || this.isAdmin === true;
        }
        return true;
      },
      message: 'Admin role can only be set by existing admins'
    }
  },
  isAdmin: {
    type: Boolean,
    required: true,
    default: false,
    validate: {
      validator: async function(v) {
        // Allow setting isAdmin if no admin exists yet
        if (v === true) {
          const adminCount = await this.constructor.countDocuments({ role: 'admin' });
          return adminCount === 0 || !this.isNew;
        }
        return true;
      },
      message: 'Admin status can only be set by existing admins'
    }
  },
  shopName: {
    type: String,
    default: ''
  },
  shopDescription: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  try {
    return await bcrypt.compare(enteredPassword, this.password);
  } catch (error) {
    console.error('Password matching error:', error);
    return false;
  }
};

// Encrypt password using bcrypt
userSchema.pre('save', async function(next) {
  try {
    if (!this.isModified('password')) {
      return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const User = mongoose.model('User', userSchema);

module.exports = User; 