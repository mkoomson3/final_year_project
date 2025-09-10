require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

const createFirstAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Delete existing admin if any
    await User.deleteMany({ role: 'admin' });
    console.log('Deleted existing admin users');

    // Create admin user with plain password
    const password = '12345678'; // Simple password for testing

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@example.com',
      password: password, // plain password, not hashed!
      role: 'admin',
      isAdmin: true
    });

    console.log('Admin user created successfully:');
    console.log('Email:', admin.email);
    console.log('Password:', password);
    console.log('Role:', admin.role);
    console.log('isAdmin:', admin.isAdmin);

    // Verify the password can be matched
    const isMatch = await admin.matchPassword(password);
    console.log('Password verification test:', isMatch ? 'Success' : 'Failed');

  } catch (error) {
    console.error('Error creating admin:', error);
  } finally {
    await mongoose.disconnect();
  }
};

createFirstAdmin(); 