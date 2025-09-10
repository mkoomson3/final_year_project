import React, { useEffect } from 'react';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardStats } from '../store/slices/sellerSlice';
import { logout } from '../store/slices/authSlice';
import './SellerDashboard.css';

const SellerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    dispatch(fetchDashboardStats());
  }, [dispatch, user, navigate]);

  const handleTabChange = (tab) => {
    navigate(`/seller/${tab}`);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getActiveTab = () => {
    const path = location.pathname.split('/').pop();
    return path || 'dashboard';
  };

  return (
    <div className="seller-dashboard-container">
      {/* Navigation Sidebar */}
      <div className="seller-sidebar">
        <div className="seller-logo">
          <h2>Seller Portal</h2>
        </div>
        <nav className="seller-nav">
          <button 
            className={`nav-item ${getActiveTab() === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleTabChange('dashboard')}
          >
            <i className="fas fa-chart-line"></i>
            Dashboard
          </button>
          <button 
            className={`nav-item ${getActiveTab() === 'products' ? 'active' : ''}`}
            onClick={() => handleTabChange('products')}
          >
            <i className="fas fa-box"></i>
            Products
          </button>
          <button 
            className={`nav-item ${getActiveTab() === 'orders' ? 'active' : ''}`}
            onClick={() => handleTabChange('orders')}
          >
            <i className="fas fa-shopping-cart"></i>
            Orders
          </button>
          <button 
            className={`nav-item ${getActiveTab() === 'add-product' ? 'active' : ''}`}
            onClick={() => handleTabChange('add-product')}
          >
            <i className="fas fa-plus"></i>
            Add Product
          </button>
          <button 
            className={`nav-item ${getActiveTab() === 'profile' ? 'active' : ''}`}
            onClick={() => handleTabChange('profile')}
          >
            <i className="fas fa-user"></i>
            Profile
          </button>
          <div className="nav-item-spacer" style={{ flexGrow: 1 }}></div>
          <button 
            className="nav-item"
            onClick={handleLogout}
          >
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="seller-main-content">
        <Outlet />
      </div>
    </div>
  );
};

export default SellerDashboard; 