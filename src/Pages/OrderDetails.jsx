import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { API_URL } from '../config';
import { toast } from 'react-toastify';
import './OrderDetails.css';

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId, user, navigate]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_URL}/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );

      if (response.data) {
        setOrder(response.data);
      } else {
        setError('Order not found');
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      setError(error.response?.data?.message || 'Failed to fetch order details');
      toast.error('Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    // Ensure price is a number and handle potential null/undefined values
    const numPrice = Number(price) || 0;
    return `GH₵${(numPrice / 100).toFixed(2)}`;
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return '#ff9800';
      case 'processing':
        return '#2196f3';
      case 'shipped':
        return '#4caf50';
      case 'delivered':
        return '#8bc34a';
      case 'cancelled':
        return '#f44336';
      default:
        return '#757575';
    }
  };

  if (loading) {
    return (
      <div className="order-details-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="order-details-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/profile')} className="btn-primary">
            Back to Profile
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-details-container">
        <div className="error-message">
          <h2>Order Not Found</h2>
          <p>The order you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/profile')} className="btn-primary">
            Back to Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="order-details-container">
      <div className="order-details-card">
        <div className="order-header">
          <button 
            onClick={() => navigate('/profile')} 
            className="back-button"
          >
            ← Back to Profile
          </button>
          <h1>Order Details</h1>
        </div>

        <div className="order-info">
          <div className="order-meta">
            <div className="meta-item">
              <span className="label">Order ID:</span>
              <span className="value">{order.id}</span>
            </div>
            <div className="meta-item">
              <span className="label">Tracking Number:</span>
              <span className="value tracking-number">{order.tracking_number || 'Not assigned yet'}</span>
            </div>
            <div className="meta-item">
              <span className="label">Order Date:</span>
              <span className="value">{new Date(order.created_at).toLocaleDateString()}</span>
            </div>
            <div className="meta-item">
              <span className="label">Status:</span>
              <span 
                className="value status-badge" 
                style={{ backgroundColor: getStatusColor(order.status) }}
              >
                {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
              </span>
            </div>
            <div className="meta-item">
              <span className="label">Payment Status:</span>
              <span className={`value payment-status ${order.is_paid ? 'paid' : 'unpaid'}`}>
                {order.is_paid ? 'Paid' : 'Unpaid'}
              </span>
            </div>
          </div>
        </div>

        <div className="order-items">
          <h3>Order Items</h3>
          {order.order_items && order.order_items.length > 0 ? (
            <div className="items-list">
              {order.order_items.map((item, index) => (
                <div key={index} className="order-item">
                  <div className="item-image">
                    <img 
                      src={item.products?.image_url || '/images/placeholder.svg'} 
                      alt={item.products?.name || 'Product'}
                      onError={(e) => {
                        e.target.src = '/images/placeholder.svg';
                      }}
                    />
                  </div>
                  <div className="item-details">
                    <h4>{item.products?.name || 'Product'}</h4>
                    <p>Quantity: {item.quantity}</p>
                    <p>Size: {item.size || 'N/A'}</p>
                    <p>Price: {formatPrice(item.price)}</p>
                  </div>
                  <div className="item-total">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No items found for this order.</p>
          )}
        </div>

        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>{formatPrice(order.total_price || 0)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping:</span>
            <span>Free</span>
          </div>
          <div className="summary-row total">
            <span>Total:</span>
            <span>{formatPrice(order.total_price || 0)}</span>
          </div>
        </div>

        {order.shipping_address && (
          <div className="shipping-info">
            <h3>Shipping Address</h3>
            <div className="address">
              <p>{order.shipping_address.fullName}</p>
              <p>{order.shipping_address.address}</p>
              <p>{order.shipping_address.city}, {order.shipping_address.state}</p>
              <p>{order.shipping_address.postalCode}</p>
              <p>{order.shipping_address.country}</p>
              {order.shipping_address.phone && <p>Phone: {order.shipping_address.phone}</p>}
            </div>
          </div>
        )}

        <div className="order-actions">
          {order.tracking_number && (
            <button className="btn-secondary">
              Track Package
            </button>
          )}
          <button 
            onClick={() => navigate('/shop')} 
            className="btn-primary"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
