import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import './SellersPage.css';

const SellersPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Check if user is logged in
  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="seller-container">
      <header className="seller-header">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search your products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button>Search</button>
        </div>
        <nav className="seller-nav">
          <button onClick={() => navigate('/seller/orders')}>Orders</button>
          <button onClick={() => navigate('/seller/inventory')}>Inventory</button>
          <button onClick={() => navigate('/seller/profile')}>Profile</button>
        </nav>
      </header>

      <main className="seller-main">
        <aside className="dashboard">
          <h3>Seller Dashboard</h3>
          <ul>
            <li>Overview</li>
            <li>Products</li>
            <li>Orders</li>
            <li>Analytics</li>
            <li>Settings</li>
          </ul>
        </aside>

        <section className="seller-content">
          <div className="stats-overview">
            <div className="stat-card">
              <h3>Total Sales</h3>
              <p className="stat-value">$0.00</p>
            </div>
            <div className="stat-card">
              <h3>Active Products</h3>
              <p className="stat-value">0</p>
            </div>
            <div className="stat-card">
              <h3>Pending Orders</h3>
              <p className="stat-value">0</p>
            </div>
          </div>

          <div className="recent-orders">
            <h2>Recent Orders</h2>
            <div className="orders-list">
              <p>No recent orders</p>
            </div>
          </div>

          <div className="product-management">
            <h2>Product Management</h2>
            <button className="add-product-btn">Add New Product</button>
            <div className="products-list">
              <p>No products listed</p>
            </div>
          </div>

          <div className="seller-actions">
            <button 
              className="action-button"
              onClick={() => navigate('/seller/products')}
            >
              Manage Products
            </button>
            <button 
              className="action-button"
              onClick={() => navigate('/seller/orders')}
            >
              View Orders
            </button>
            <button 
              className="action-button"
              onClick={() => navigate('/seller/profile')}
            >
              Edit Profile
            </button>
          </div>
        </section>
      </main>

      <footer className="seller-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Seller Support</h4>
            <p>Get help with your seller account</p>
          </div>
          <div className="footer-section">
            <h4>Resources</h4>
            <ul>
              <li>Seller Guidelines</li>
              <li>Pricing & Fees</li>
              <li>Shipping Options</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact Support</h4>
            <div className="support-links">
              <a href="/help-center">Help Center</a>
              <a href="/email-support">Email Support</a>
              <a href="/live-chat">Live Chat</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SellersPage; 