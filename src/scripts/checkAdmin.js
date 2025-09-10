require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

const checkAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find admin user
    const admin = await User.findOne({ role: 'admin' });
    
    if (admin) {
      console.log('Admin user found:');
      console.log('Email:', admin.email);
      console.log('Role:', admin.role);
      console.log('isAdmin:', admin.isAdmin);
      console.log('Created at:', admin.createdAt);
    } else {
      console.log('No admin user found in database');
    }

  } catch (error) {
    console.error('Error checking admin:', error);
  } finally {
    await mongoose.disconnect();
  }
};

checkAdmin(); 