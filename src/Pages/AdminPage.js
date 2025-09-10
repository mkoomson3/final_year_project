import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import './AdminPage.css';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    navigate('/login');
    return null;
  }

  return (
    <div className="admin-container">
      <div className="admin-sidebar">
        <h2>Admin Panel</h2>
        <nav>
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''} 
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'products' ? 'active' : ''} 
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button 
            className={activeTab === 'orders' ? 'active' : ''} 
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
          <button 
            className={activeTab === 'customers' ? 'active' : ''} 
            onClick={() => setActiveTab('customers')}
          >
            Customers
          </button>
        </nav>
      </div>
      
      <div className="admin-content">
        {activeTab === 'dashboard' && (
          <div className="dashboard">
            <h1>Dashboard Overview</h1>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Sales</h3>
                <p>$0.00</p>
              </div>
              <div className="stat-card">
                <h3>Total Orders</h3>
                <p>0</p>
              </div>
              <div className="stat-card">
                <h3>Total Products</h3>
                <p>0</p>
              </div>
              <div className="stat-card">
                <h3>Total Customers</h3>
                <p>0</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="products">
            <h1>Product Management</h1>
            <button className="add-product-btn">Add New Product</button>
            <div className="products-list">
              {/* Product list will go here */}
              <p>No products available</p>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="orders">
            <h1>Order Management</h1>
            <div className="orders-list">
              {/* Orders list will go here */}
              <p>No orders available</p>
            </div>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="customers">
            <h1>Customer Management</h1>
            <div className="customers-list">
              {/* Customers list will go here */}
              <p>No customers available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage; 