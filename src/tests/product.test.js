const request = require('supertest');
const app = require('../server');
const { testProduct, mockRequest, mockResponse } = require('./setup');
const Product = require('../models/Product');

describe('Product API', () => {
  describe('GET /api/products', () => {
    it('should get all products', async () => {
      const res = await request(app)
        .get('/api/products')
        .expect(200);

      expect(Array.isArray(res.body)).toBeTruthy();
    });

    it('should get products with pagination', async () => {
      const res = await request(app)
        .get('/api/products?page=1&limit=10')
        .expect(200);

      expect(res.body.products).toBeDefined();
      expect(res.body.pagination).toBeDefined();
    });
  });

  describe('GET /api/products/:id', () => {
    it('should get product by id', async () => {
      const product = await Product.create(testProduct);
      
      const res = await request(app)
        .get(`/api/products/${product._id}`)
        .expect(200);

      expect(res.body.name).toBe(testProduct.name);
    });

    it('should return 404 for non-existent product', async () => {
      const res = await request(app)
        .get(`/api/products/${new mongoose.Types.ObjectId()}`)
        .expect(404);
    });
  });

  describe('POST /api/products', () => {
    it('should create new product', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(testProduct)
        .expect(201);

      expect(res.body.name).toBe(testProduct.name);
    });

    it('should validate required fields', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send({})
        .expect(400);

      expect(res.body.errors).toBeDefined();
    });
  });

  describe('PUT /api/products/:id', () => {
    it('should update product', async () => {
      const product = await Product.create(testProduct);
      const updateData = { name: 'Updated Product' };

      const res = await request(app)
        .put(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .send(updateData)
        .expect(200);

      expect(res.body.name).toBe(updateData.name);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete product', async () => {
      const product = await Product.create(testProduct);

      await request(app)
        .delete(`/api/products/${product._id}`)
        .set('Authorization', `Bearer ${generateTestToken()}`)
        .expect(200);

      const deletedProduct = await Product.findById(product._id);
      expect(deletedProduct).toBeNull();
    });
  });
}); 