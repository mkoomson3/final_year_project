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
  const [showTryOn, setShowTryOn] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetch('/data/products.json')
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error('Error loading products:', err));
  }, []);

  // Filter products by category from URL param
  const filteredProducts = category
    ? products.filter((p) => p.category.toLowerCase() === category.toLowerCase())
    : products;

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
              src={product.image} 
              alt={product.name} 
              onError={(e) => {
                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjYwMCIgdmlld0JveD0iMCAwIDQwMCA2MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iNjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNzUgMjUwSDIyNVYzMDBIMTc1VjI1MFoiIGZpbGw9IiM5Q0EzQUYiLz4KPHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4PSIxODAiIHk9IjI4MCI+CjxwYXRoIGQ9Ik0yMCAxMEMxNS4wMjk0IDEwIDExIDEzLjAyOTQgMTEgMThWMjJDMTEgMjYuOTcwNiAxNS4wMjk0IDMwIDIwIDMwQzI0Ljk3MDYgMzAgMjkgMjYuOTcwNiAyOSAyMlYxOEMyOSAxMy4wMjk0IDI0Ljk3MDYgMTAgMjAgMTBaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik0zNSAzMkMzNSAyNi40NzcxIDMwLjUyMjkgMjIgMjUgMjJIMTVDOS40NzcxNCAyMiA1IDI2LjQ3NzEgNSAzMlYzNUg3VjMySDE1VjM1SDE3VjMySDIzVjM1SDI1VjMySDMzVjM1SDM1VjMyWiIgZmlsbD0iIzlDQTNBRiIvPgo8L3N2Zz4KPHR4dCB4PSIyMDAiIHk9IjM2MCIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0IiBmaWxsPSIjNjc3NDhGIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5JbWFnZSBOb3QgQXZhaWxhYmxlPC90eHQ+Cjwvc3ZnPg==';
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
