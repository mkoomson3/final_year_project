const Product = require('../models/ProductSupabase');

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { category, dress_type, size, color, min_price, max_price, search, page = 1, limit = 50 } = req.query;
    
    const filters = {};
    
    // Apply filters based on query params
    if (category) filters.category = category;
    if (dress_type) filters.dress_type = dress_type;
    if (size) filters.size = size;
    if (color) filters.color = color;
    if (min_price) filters.min_price = parseFloat(min_price);
    if (max_price) filters.max_price = parseFloat(max_price);
    
    // Use search method if search term provided, otherwise use findAll
    let result;
    if (search) {
      result = await Product.search(search, parseInt(page), parseInt(limit), filters);
    } else {
      result = await Product.findAll(parseInt(page), parseInt(limit), filters);
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error fetching product', error: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Seller
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      dressType,
      size,
      color,
      image,
      countInStock,
      material,
      brand
    } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      category,
      dressType,
      size,
      color,
      image,
      countInStock,
      material,
      brand,
      seller: req.user._id
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: 'Error creating product', error: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Seller
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    // Check if the user is the seller of the product
    if (product.seller.toString() !== req.user._id.toString()) {
      res.status(401).json({ message: 'Not authorized to update this product' });
      return;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: 'Error updating product', error: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Seller
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    // Check if the user is the seller of the product
    if (product.seller.toString() !== req.user._id.toString()) {
      res.status(401).json({ message: 'Not authorized to delete this product' });
      return;
    }

    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(400).json({ message: 'Error deleting product', error: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
}; 