const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');

let mongoServer;

// Setup before all tests
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

// Cleanup after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

// Cleanup after all tests
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// Test user data
const testUser = {
  _id: new mongoose.Types.ObjectId(),
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123',
  role: 'buyer'
};

// Generate test JWT token
const generateTestToken = (user = testUser) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
};

// Mock request object
const mockRequest = (user = testUser) => ({
  user,
  headers: {
    authorization: `Bearer ${generateTestToken(user)}`
  }
});

// Mock response object
const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

// Test product data
const testProduct = {
  name: 'Test Product',
  description: 'Test Description',
  price: 99.99,
  category: 'test',
  countInStock: 10,
  image: 'test.jpg'
};

// Test order data
const testOrder = {
  orderItems: [
    {
      name: 'Test Product',
      quantity: 1,
      image: 'test.jpg',
      price: 99.99,
      product: new mongoose.Types.ObjectId()
    }
  ],
  shippingAddress: {
    address: '123 Test St',
    city: 'Test City',
    postalCode: '12345',
    country: 'Test Country'
  },
  paymentMethod: 'PayPal',
  totalPrice: 99.99
};

module.exports = {
  testUser,
  testProduct,
  testOrder,
  generateTestToken,
  mockRequest,
  mockResponse
}; 