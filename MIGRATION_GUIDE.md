# MongoDB to Supabase Migration Guide

This guide will help you migrate your fashion e-commerce application from MongoDB to Supabase.

## 🚀 Quick Setup

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note down your project URL and keys

### 2. Set Up Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Update the following variables:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Your public anon key
- `SUPABASE_SERVICE_ROLE_KEY`: Your service role key (keep this secret!)

### 3. Set Up Database Schema
1. Go to your Supabase dashboard
2. Navigate to SQL Editor
3. Copy the contents of `sql/schema.sql`
4. Run the SQL in the editor

### 4. Install Dependencies
The Supabase client is already installed. If you need to reinstall:

```bash
npm install @supabase/supabase-js
```

### 5. Test Migration
Run the migration utility:

```bash
node src/utils/migration.js
```

After setting up the schema, create sample data:

```bash
node src/utils/migration.js --sample-data
```

## 📁 New File Structure

### New Files Added:
- `config/supabase.js` - Supabase configuration
- `src/models/UserSupabase.js` - User model for Supabase
- `src/models/ProductSupabase.js` - Product model for Supabase
- `src/models/OrderSupabase.js` - Order model for Supabase
- `src/controllers/userControllerSupabase.js` - Updated user controller
- `src/utils/migration.js` - Migration utility
- `sql/schema.sql` - Database schema
- `.env.example` - Environment variables template

### Files to Update:
You'll need to update your existing controllers to use the new Supabase models:
- Replace `require('../models/User')` with `require('../models/UserSupabase')`
- Replace `require('../models/Product')` with `require('../models/ProductSupabase')`
- Replace `require('../models/Order')` with `require('../models/OrderSupabase')`

## 🔄 Key Differences

### 1. Database Connection
**Before (MongoDB):**
```javascript
const connectDB = require('./config/db');
await connectDB();
```

**After (Supabase):**
```javascript
const { testConnection } = require('./config/supabase');
await testConnection();
```

### 2. Model Usage
**Before (Mongoose):**
```javascript
const user = await User.findOne({ email });
const user = new User(userData);
await user.save();
```

**After (Supabase):**
```javascript
const user = await User.findByEmail(email);
const user = await User.create(userData);
```

### 3. Data Types
- `ObjectId` → `UUID`
- `mongoose.Schema.Types.ObjectId` → `UUID` with foreign key references
- Arrays are stored as PostgreSQL arrays
- JSON data uses `JSONB` type

### 4. Authentication
Supabase provides built-in authentication, but we're using custom JWT authentication to maintain compatibility with your existing system.

## 🎯 Migration Steps

### Step 1: Set Up Supabase
1. Create Supabase project
2. Set up environment variables
3. Run database schema

### Step 2: Update Controllers
For each controller file, replace the model imports:

```javascript
// OLD
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// NEW
const User = require('../models/UserSupabase');
const Product = require('../models/ProductSupabase');
const Order = require('../models/OrderSupabase');
```

### Step 3: Update Method Calls
Update method calls to match new API:

```javascript
// OLD
const user = await User.findOne({ email });
const users = await User.find().limit(10);

// NEW
const user = await User.findByEmail(email);
const result = await User.findAll(1, 10);
const users = result.users;
```

### Step 4: Test Your Application
1. Start your server: `npm run server`
2. Test authentication endpoints
3. Test CRUD operations
4. Verify data relationships

## 📋 Database Schema

Your Supabase database includes these tables:
- `users` - User accounts and profiles
- `products` - Product catalog
- `orders` - Customer orders
- `order_items` - Order line items
- `cart_items` - Shopping cart storage
- `reviews` - Product reviews

## 🔧 Utilities

### Migration Utility
```bash
# Test connection
node src/utils/migration.js

# Create sample data
node src/utils/migration.js --sample-data
```

## 🚨 Important Notes

1. **Backup First**: Make sure you have a backup of your MongoDB data before migrating
2. **Environment Variables**: Keep your service role key secret - never expose it in client-side code
3. **Row Level Security**: Consider enabling RLS policies in Supabase for additional security
4. **Data Migration**: This guide sets up the new structure - you'll need to migrate your existing data separately

## 🎉 Benefits of Supabase

- **Built-in Authentication**: Optional built-in auth system
- **Real-time**: Built-in real-time subscriptions
- **RESTful API**: Auto-generated REST API
- **Dashboard**: Built-in admin dashboard
- **Scaling**: Automatic scaling and backups
- **PostgreSQL**: Full power of PostgreSQL

## 🆘 Troubleshooting

### Common Issues:
1. **Connection Errors**: Check your environment variables
2. **Schema Errors**: Make sure you ran the schema SQL
3. **Permission Errors**: Verify your service role key has the right permissions

### Need Help?
- Check the Supabase documentation: https://supabase.com/docs
- Review the sample controller implementation
- Test with the migration utility

Happy migrating! 🚀
