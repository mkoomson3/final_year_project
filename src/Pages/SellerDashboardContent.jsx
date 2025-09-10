import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardStats } from '../store/slices/sellerSlice';
import './SellerDashboard.css';

const SellerDashboardContent = () => {
  const dispatch = useDispatch();
  const { dashboardStats, loading, error } = useSelector(state => state.seller);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="seller-dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="seller-dashboard-error">
        <i className="fas fa-exclamation-circle"></i>
        <p>{error}</p>
        <button onClick={() => dispatch(fetchDashboardStats())}>
          Try Again
        </button>
      </div>
    );
  }

  // Ensure dashboardStats exists and has the required properties
  const stats = dashboardStats?.stats || {
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    averageRating: 0
  };
  const recentOrders = dashboardStats?.recentOrders || [];
  const lowStockProducts = dashboardStats?.lowStockProducts || [];

  return (
    <div className="seller-dashboard-content">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome to your seller dashboard</p>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <i className="fas fa-box"></i>
          <div className="stat-info">
            <h3>Total Products</h3>
            <p>{stats.totalProducts}</p>
          </div>
        </div>
        <div className="stat-card">
          <i className="fas fa-shopping-cart"></i>
          <div className="stat-info">
            <h3>Total Orders</h3>
            <p>{stats.totalOrders}</p>
          </div>
        </div>
        <div className="stat-card">
          <i className="fas fa-dollar-sign"></i>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <p>${stats.totalRevenue.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card">
          <i className="fas fa-star"></i>
          <div className="stat-info">
            <h3>Average Rating</h3>
            <p>{stats.averageRating.toFixed(1)}</p>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="dashboard-section">
        <h2>Recent Orders</h2>
        {recentOrders.length > 0 ? (
          <div className="orders-list">
            {recentOrders.map(order => (
              <div key={order._id} className="order-item">
                <div className="order-info">
                  <h4>Order #{order._id}</h4>
                  <p>Status: {order.status}</p>
                  <p>Total: ${order.total.toFixed(2)}</p>
                </div>
                <div className="order-date">
                  {new Date(order.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No recent orders</p>
        )}
      </div>

      {/* Low Stock Alerts */}
      <div className="dashboard-section">
        <h2>Low Stock Alerts</h2>
        {lowStockProducts.length > 0 ? (
          <div className="low-stock-list">
            {lowStockProducts.map(product => (
              <div key={product._id} className="low-stock-item">
                <img src={product.images[0]} alt={product.name} />
                <div className="product-info">
                  <h4>{product.name}</h4>
                  <p>Stock: {product.stock}</p>
                </div>
                <button className="restock-button">Restock</button>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No low stock alerts</p>
        )}
      </div>
    </div>
  );
};

export default SellerDashboardContent;
