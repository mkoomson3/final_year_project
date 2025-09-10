import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaTrash, FaUser, FaHeart, FaHistory, FaCog } from 'react-icons/fa';
import { moveToCart, removeFromSaved } from '../store/slices/cartSlice';
import './Profile.css';

const Icon = ({ icon: IconComponent, size = 16 }) => {
  return <IconComponent size={size} />;
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [error, setError] = useState(null);
  const user = useSelector((state) => state.auth.user);
  const savedItems = useSelector((state) => state.cart.savedItems);
  const dispatch = useDispatch();

  // Debug logging
  console.log('Profile component rendered:', { user, savedItems, activeTab });
  console.log('User object details:', {
    userType: typeof user,
    userKeys: user ? Object.keys(user) : 'No user',
    userEmail: user?.email,
    userName: user?.name,
    userRole: user?.role,
    userId: user?._id || user?.id
  });
  console.log('User object details:', {
    userType: typeof user,
    userKeys: user ? Object.keys(user) : 'No user',
    userEmail: user?.email,
    userName: user?.name,
    userRole: user?.role,
    userId: user?._id || user?.id
  });

  // Check if user is logged in
  if (!user) {
    console.log('User not logged in, showing login prompt');
    return (
      <div className="profile-container">
        <div className="profile-content">
          <div className="profile-info">
            <h2>Please Log In</h2>
            <p>You need to be logged in to view your profile.</p>
            <Link to="/login" className="continue-shopping-btn">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Show error if there is one
  if (error) {
    return (
      <div className="profile-container">
        <div className="profile-content">
          <div className="profile-info">
            <h2>Error</h2>
            <p>An error occurred while loading your profile: {error}</p>
            <button 
              onClick={() => setError(null)}
              className="continue-shopping-btn"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleMoveToCart = (item) => {
    try {
      console.log('Moving item to cart:', item);
      dispatch(moveToCart(item._id || item.id));
    } catch (err) {
      console.error('Error moving item to cart:', err);
      setError('Failed to move item to cart');
    }
  };

  const handleRemoveSaved = (itemId) => {
    try {
      console.log('Removing item from saved:', itemId);
      dispatch(removeFromSaved(itemId));
    } catch (err) {
      console.error('Error removing item from saved:', err);
      setError('Failed to remove item from saved');
    }
  };

  const renderProfileInfo = () => (
    <div className="profile-info">
      <h2>Profile Information</h2>
      <div className="info-group">
        <label>Name</label>
        <p>{user?.name || 'Not provided'}</p>
      </div>
      <div className="info-group">
        <label>Email</label>
        <p>{user?.email || 'Not provided'}</p>
      </div>
      <div className="info-group">
        <label>Role</label>
        <p>{user?.role || 'Not specified'}</p>
      </div>
      <div className="info-group">
        <label>User ID</label>
        <p>{user?._id || user?.id || 'Not available'}</p>
      </div>
    </div>
  );

  const renderSavedItems = () => (
    <div className="saved-items-section">
      <h2>Saved Items</h2>
      {(!savedItems || savedItems.length === 0) ? (
        <div className="empty-saved-items">
          <div className="empty-icon">
            <Icon icon={FaHeart} size={24} />
          </div>
          <h3>No Saved Items</h3>
          <p>Items you save for later will appear here</p>
          <Link to="/" className="continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="saved-items-grid">
          {savedItems.map((item) => (
            <div key={item._id || item.id || `item-${Math.random()}`} className="saved-item">
              <img 
                src={item.image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=400&fit=crop'} 
                alt={item.name || 'Product'} 
              />
              <div className="item-details">
                <h4>{item.name || 'Unknown Product'}</h4>
                <p>${item.price || 0}</p>
                <div className="item-actions">
                  <button 
                    className="action-button move-to-cart"
                    onClick={() => handleMoveToCart(item)}
                  >
                    <span className="button-content">
                      <span className="icon"><FaShoppingCart /></span>
                      <span className="text">Move to Cart</span>
                    </span>
                  </button>
                  <button 
                    className="action-button remove"
                    onClick={() => handleRemoveSaved(item._id || item.id)}
                  >
                    <span className="button-content">
                      <span className="icon"><FaTrash /></span>
                      <span className="text">Remove</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderTabContent = () => {
    try {
      switch (activeTab) {
        case 'profile':
          return renderProfileInfo();
        case 'saved':
          return renderSavedItems();
        case 'orders':
          return <div>Order history will be displayed here</div>;
        case 'settings':
          return <div>Account settings will be displayed here</div>;
        default:
          return null;
      }
    } catch (err) {
      console.error('Error rendering tab content:', err);
      setError('Failed to load profile content');
      return (
        <div className="profile-info">
          <h2>Error</h2>
          <p>Failed to load profile content. Please try again.</p>
        </div>
      );
    }
  };

  try {
    return (
      <div className="profile-container">
        <div className="profile-tabs">
          <button 
            className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <span className="button-content">
              <span className="icon"><FaUser /></span>
              <span className="text">Profile</span>
            </span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            <span className="button-content">
              <span className="icon"><FaHeart /></span>
              <span className="text">Saved Items</span>
            </span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <span className="button-content">
              <span className="icon"><FaHistory /></span>
              <span className="text">Orders</span>
            </span>
          </button>
          <button 
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span className="button-content">
              <span className="icon"><FaCog /></span>
              <span className="text">Settings</span>
            </span>
          </button>
        </div>
        <div className="profile-content">
          {renderTabContent()}
        </div>
      </div>
    );
  } catch (err) {
    console.error('Error rendering Profile component:', err);
    return (
      <div className="profile-container">
        <div className="profile-content">
          <div className="profile-info">
            <h2>Error</h2>
            <p>An unexpected error occurred: {err.message}</p>
            <button 
              onClick={() => window.location.reload()}
              className="continue-shopping-btn"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }
};

export default Profile;
