import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaComments } from 'react-icons/fa';
import './Shop.css';

const Shop = () => {
  const { user } = useSelector((state) => state.auth);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        // Handle both paginated and direct array responses
        const productList = data.products || data;
        setProducts(productList);
      })
      .catch((err) => console.error('Error loading products:', err));
  }, []);

  const openStyleConsultant = () => {
    window.dispatchEvent(new CustomEvent('openStyleConsultant', {
      detail: {
        product: null,
        context: 'shop_page'
      }
    }));
  };

  // Group products by category
  const groupedProducts = products.reduce((acc, product) => {
    if (!acc[product.category]) acc[product.category] = [];
    acc[product.category].push(product);
    return acc;
  }, {});

  const renderCategory = (title, description, categoryProducts, category) => (
    <div className="category-group" key={category}>
      <h2 className="category-title">{title}</h2>
      <p className="category-description">{description}</p>
      <div className="category-grid">
        {categoryProducts.map((product) => (
          <div className="category-card" key={product.id}>
            <img 
              src={product.image_url || product.images?.[0] || '/images/placeholder.svg'} 
              alt={product.name} 
              onError={(e) => {
                e.target.src = '/images/placeholder.svg';
              }}
            />
            <div className="category-overlay">
              <h3>{product.name}</h3>
              <Link to={`/category/${category}`} className="shop-btn">Shop</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="shop-container">
      <div className="shop-header">
        <h1>Shop All Collections</h1>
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

      {groupedProducts.men && renderCategory("Men's Collection", "Stylish and bold designs", groupedProducts.men, 'men')}
      {groupedProducts.women && renderCategory("Women's Collection", "Elegant and modern fashion", groupedProducts.women, 'women')}
    </div>
  );
};

export default Shop;
