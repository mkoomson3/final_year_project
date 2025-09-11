import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaCamera, FaComments } from 'react-icons/fa';
import VisualTryOn from '../Components/VisualTryOn/VisualTryOn';
import './ShopCategory.css';

const ShopCategory = () => {
  const navigate = useNavigate();
  const { category } = useParams();
  const user = useSelector((state) => state.auth.user);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTryOn, setShowTryOn] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        // Map URL category to database category
        const categoryMap = {
          'men': 'mens',
          'women': 'womens',
          'kids': 'kids'
        };
        
        const dbCategory = category ? categoryMap[category.toLowerCase()] || category : null;
        const url = dbCategory ? `/api/products?category=${dbCategory}` : '/api/products';
        
        console.log(`🔍 Fetching products for category: ${category} -> ${dbCategory}`);
        console.log(`📡 API URL: ${url}`);
        
        const res = await fetch(url);
        const data = await res.json();
        
        console.log(`📦 Received data:`, data);
        
        // Handle both paginated and direct array responses
        const productList = data.products || data;
        setProducts(productList);
        
        console.log(`✅ Set ${productList.length} products`);
      } catch (err) {
        console.error('Error loading products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  // Products are already filtered by the API if category is provided
  const filteredProducts = products;

  const handleItemClick = (product) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'buyer') {
      alert('Only buyers can view product details');
      return;
    }

    navigate(`/product/${product.id}`, { state: { item: product } });
  };

  const handleTryOnClick = (e, product) => {
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'buyer') {
      alert('Only buyers can use virtual try-on');
      return;
    }

    setSelectedProduct(product);
    setShowTryOn(true);
  };

  const handleTryOnAddToCart = (tryOnData) => {
    console.log('Adding to cart from try-on:', tryOnData);
    setShowTryOn(false);
  };

  const openStyleConsultant = () => {
    window.dispatchEvent(new CustomEvent('openStyleConsultant', {
      detail: {
        product: null,
        context: 'category_page',
        category: category
      }
    }));
  };

  return (
    <div className="shop-category-container">
      <div className="category-header">
        <h1>{category ? (category.toLowerCase() === 'men' ? "Men's Collection" : `${category.charAt(0).toUpperCase() + category.slice(1)}'s Dresses`) : 'All Dresses'}</h1>
        {user && user.role === 'buyer' && (
          <button 
            className="style-advice-btn"
            onClick={openStyleConsultant}
            title="Get AI Style Advice"
          >
            <FaComments /> Get Style Advice
          </button>
        )}
      </div>

      <div className="category-grid">
        {filteredProducts.length === 0 && <p>No products found in this category.</p>}
        {filteredProducts.map((product) => (
          <div 
            key={product.id} 
            className="category-item"
            onClick={() => handleItemClick(product)}
            style={{ cursor: 'pointer' }}
          >
            <img 
              src={product.image_url || product.images?.[0] || '/images/placeholder.svg'} 
              alt={product.name} 
              onError={(e) => {
                e.target.src = '/images/placeholder.svg';
              }}
            />
            <div className="item-overlay">
              <h3>{product.name}</h3>
              <p>{user ? 'Click to View Details' : 'Login to View Details'}</p>
              {user && user.role === 'buyer' && (
                <button 
                  className="quick-try-on-btn"
                  onClick={(e) => handleTryOnClick(e, product)}
                  title="Quick Virtual Try-On"
                >
                  <FaCamera /> Try On
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {selectedProduct && (
        <VisualTryOn
          product={selectedProduct}
          isOpen={showTryOn}
          onClose={() => setShowTryOn(false)}
          onAddToCart={handleTryOnAddToCart}
        />
      )}
    </div>
  );
};

export default ShopCategory;
