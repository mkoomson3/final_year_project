// Safe Server Startup Script
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables first
dotenv.config();

console.log('🔧 Starting server diagnostics...');

// Check required environment variables
const requiredEnvVars = ['JWT_SECRET', 'MONGODB_URI'];
const missingEnvVars = requiredEnvVars.filter(key => !process.env[key]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  console.log('📝 Please check your .env file');
  process.exit(1);
}

console.log('✅ Environment variables validated');

// Test database connection
async function testDatabaseConnection() {
  try {
    const mongoose = require('mongoose');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000 // 5 second timeout
    });
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

// Test required dependencies
function testDependencies() {
  const requiredDeps = [
    'express', 'cors', 'mongoose', 'jsonwebtoken', 
    'bcryptjs', 'dotenv'
  ];
  
  const missingDeps = [];
  
  for (const dep of requiredDeps) {
    try {
      require(dep);
    } catch (error) {
      missingDeps.push(dep);
    }
  }
  
  if (missingDeps.length > 0) {
    console.error('❌ Missing dependencies:', missingDeps.join(', '));
    console.log('📦 Run: npm install');
    return false;
  }
  
  console.log('✅ All dependencies available');
  return true;
}

// Main startup function
async function startServer() {
  console.log('🚀 Initializing E-Commerce Server...');
  
  // Test dependencies first
  if (!testDependencies()) {
    process.exit(1);
  }
  
  // Test database connection
  if (!(await testDatabaseConnection())) {
    console.log('🔄 Retrying database connection in 5 seconds...');
    setTimeout(async () => {
      if (!(await testDatabaseConnection())) {
        console.error('❌ Database connection failed after retry');
        process.exit(1);
      } else {
        startMainServer();
      }
    }, 5000);
    return;
  }
  
  startMainServer();
}

function startMainServer() {
  try {
    // Import and start the main server
    console.log('📂 Loading server modules...');
    require('./server.js');
    console.log('✅ Server started successfully');
  } catch (error) {
    console.error('❌ Server startup failed:', error.message);
    console.error('📋 Stack trace:', error.stack);
    
    // Try fallback to working server
    console.log('🔄 Attempting fallback to working-server...');
    try {
      require('./working-server.js');
      console.log('✅ Fallback server started');
    } catch (fallbackError) {
      console.error('❌ Fallback server also failed:', fallbackError.message);
      process.exit(1);
    }
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error.message);
  console.error('📋 Stack:', error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer();
