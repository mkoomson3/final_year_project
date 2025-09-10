import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchSellerProducts, deleteProduct } from '../store/slices/sellerSlice';
import './SellerProducts.css';

const SellerProducts = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector(state => state.seller);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    dispatch(fetchSellerProducts());
  }, [dispatch]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await dispatch(deleteProduct(productId)).unwrap();
        // Refresh products after deletion
        dispatch(fetchSellerProducts());
      } catch (error) {
        console.error('Failed to delete product:', error);
      }
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'stock-asc':
        return a.countInStock - b.countInStock;
      case 'stock-desc':
        return b.countInStock - a.countInStock;
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="seller-products-loading">
        <div className="loading-spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="seller-products-error">
        <i className="fas fa-exclamation-circle"></i>
        <p>{error}</p>
        <button onClick={() => dispatch(fetchSellerProducts())}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="seller-products">
      <div className="products-header">
        <h1>My Products</h1>
        <button 
          className="add-product-btn"
          onClick={() => navigate('/seller/add-product')}
        >
          <i className="fas fa-plus"></i>
          Add New Product
        </button>
      </div>

      <div className="products-controls">
        <div className="search-bar">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>

        <div className="filters">
          <select 
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            <option value="all">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing">Clothing</option>
            <option value="Books">Books</option>
            <option value="Home">Home & Garden</option>
          </select>

          <select 
            value={sortBy}
            onChange={handleSortChange}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="stock-asc">Stock: Low to High</option>
            <option value="stock-desc">Stock: High to Low</option>
          </select>
        </div>
      </div>

      <div className="products-grid">
        {sortedProducts.length > 0 ? (
          sortedProducts.map(product => (
            <div key={product._id} className="product-card">
              <div className="product-image">
                <img src={product.image} alt={product.name} />
                <div className="product-status">
                  <span className={`status-badge ${product.countInStock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                    {product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="product-category">{product.category}</p>
                <p className="product-price">${product.price.toFixed(2)}</p>
                <p className="product-stock">
                  Stock: {product.countInStock} units
                </p>
              </div>
              <div className="product-actions">
                <button 
                  className="edit-btn"
                  onClick={() => navigate(`/seller/products/${product._id}/edit`)}
                >
                  <i className="fas fa-edit"></i>
                  Edit
                </button>
                <button 
                  className="delete-btn"
                  onClick={() => handleDeleteProduct(product._id)}
                >
                  <i className="fas fa-trash"></i>
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-products">
            <i className="fas fa-box-open"></i>
            <p>No products found</p>
            <button 
              className="add-first-product-btn"
              onClick={() => navigate('/seller/add-product')}
            >
              Add Your First Product
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerProducts; 