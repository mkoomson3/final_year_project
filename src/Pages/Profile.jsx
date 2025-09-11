import React, { useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaTrash, FaUser, FaHeart, FaHistory, FaCog, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import { moveToCart, removeFromSaved } from '../store/slices/cartSlice';
import { UPDATE_USER_PROFILE } from '../store/slices/authSlice';
import { API_URL } from '../config';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Profile.css';

const Icon = ({ icon: IconComponent, size = 16 }) => {
  return <IconComponent size={size} />;
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  
  const user = useSelector((state) => state.auth.user);
  const savedItems = useSelector((state) => state.cart.savedItems);
  const dispatch = useDispatch();

  // Initialize edit form when user data is available
  React.useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  // Fetch user orders
  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const response = await axios.get(
        `${API_URL}/orders/myorders`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          }
        }
      );

      if (response.data) {
        setOrders(response.data.orders || response.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoadingOrders(false);
    }
  }, [user?.token]);

  // Fetch orders when orders tab is active
  React.useEffect(() => {
    if (activeTab === 'orders' && user?.token) {
      fetchOrders();
    }
  }, [activeTab, user?.token, fetchOrders]);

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

  const handleUpdateProfile = async () => {
    setIsLoading(true);
    try {
      const response = await axios.put(
        `${API_URL}/users/profile`,
        editForm,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        dispatch(UPDATE_USER_PROFILE(response.data.user));
        setIsEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        throw new Error(response.data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || ''
    });
    setIsEditing(false);
  };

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
      <div className="profile-header">
        <h2>Profile Information</h2>
        {!isEditing ? (
          <button 
            className="edit-button"
            onClick={() => setIsEditing(true)}
          >
            <FaEdit /> Edit Profile
          </button>
        ) : (
          <div className="edit-actions">
            <button 
              className="save-button"
              onClick={handleUpdateProfile}
              disabled={isLoading}
            >
              <FaSave /> {isLoading ? 'Saving...' : 'Save'}
            </button>
            <button 
              className="cancel-button"
              onClick={handleCancelEdit}
              disabled={isLoading}
            >
              <FaTimes /> Cancel
            </button>
          </div>
        )}
      </div>
      
      {!isEditing ? (
        <>
          <div className="info-group">
            <label>Name</label>
            <p>{user?.name || 'Not provided'}</p>
          </div>
          <div className="info-group">
            <label>Email</label>
            <p>{user?.email || 'Not provided'}</p>
          </div>
          <div className="info-group">
            <label>Phone</label>
            <p>{user?.phone || 'Not provided'}</p>
          </div>
          <div className="info-group">
            <label>Address</label>
            <p>{user?.address || 'Not provided'}</p>
          </div>
          <div className="info-group">
            <label>Role</label>
            <p>{user?.role || 'Customer'}</p>
          </div>
        </>
      ) : (
        <form className="edit-form">
          <div className="info-group">
            <label>Name</label>
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              placeholder="Enter your name"
            />
          </div>
          <div className="info-group">
            <label>Email</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              placeholder="Enter your email"
            />
          </div>
          <div className="info-group">
            <label>Phone</label>
            <input
              type="tel"
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              placeholder="Enter your phone number"
            />
          </div>
          <div className="info-group">
            <label>Address</label>
            <textarea
              value={editForm.address}
              onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              placeholder="Enter your address"
              rows="3"
            />
          </div>
        </form>
      )}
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

  const renderOrders = () => (
    <div className="orders-section">
      <div className="orders-header">
        <h2>Order History</h2>
        <button 
          className="refresh-button"
          onClick={fetchOrders}
          disabled={loadingOrders}
        >
          {loadingOrders ? 'Loading...' : 'Refresh'}
        </button>
      </div>
      
      {loadingOrders ? (
        <div className="loading-orders">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="empty-orders">
          <div className="empty-icon">
            <Icon icon={FaHistory} size={24} />
          </div>
          <h3>No Orders Yet</h3>
          <p>Your order history will appear here once you make your first purchase</p>
          <Link to="/" className="continue-shopping-btn">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-item">
              <div className="order-header">
                <div className="order-info">
                  <h4>Order #{order.id.slice(0, 8)}</h4>
                  <p className="order-date">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="order-status">
                  <span className={`status-badge ${order.status}`}>
                    {order.status}
                  </span>
                  <p className="order-total">GH₵ {order.total_amount}</p>
                </div>
              </div>
              
              {order.tracking_number && (
                <div className="tracking-info">
                  <strong>Tracking Number:</strong> {order.tracking_number}
                </div>
              )}
              
              <div className="payment-info">
                <span className={`payment-status ${order.payment_status}`}>
                  Payment: {order.payment_status}
                </span>
                {order.payment_method && (
                  <span className="payment-method">via {order.payment_method}</span>
                )}
              </div>
              
              {order.order_items && order.order_items.length > 0 && (
                <div className="order-items">
                  <h5>Items ({order.order_items.length})</h5>
                  <div className="items-preview">
                    {order.order_items.slice(0, 3).map((item) => (
                      <div key={item.id} className="item-preview">
                        <img 
                          src={item.products?.image_url || '/images/placeholder.svg'} 
                          alt={item.products?.name || 'Product'} 
                        />
                        <div className="item-info">
                          <span className="item-name">{item.products?.name || 'Product'}</span>
                          <span className="item-details">Qty: {item.quantity} × GH₵ {item.price}</span>
                        </div>
                      </div>
                    ))}
                    {order.order_items.length > 3 && (
                      <div className="more-items">
                        +{order.order_items.length - 3} more items
                      </div>
                    )}
                  </div>
                </div>
              )}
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
          return renderOrders();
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
