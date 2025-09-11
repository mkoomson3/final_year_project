import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';
import { toast } from 'react-toastify';
import './OrderTracking.css';

const OrderTracking = () => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleTrackOrder = async (e) => {
    e.preventDefault();
    
    if (!trackingNumber.trim()) {
      toast.error('Please enter a tracking number');
      return;
    }

    setLoading(true);
    setError(null);
    setOrderData(null);

    try {
      const response = await axios.get(
        `${API_URL}/orders/track/${trackingNumber.trim()}`
      );

      if (response.data.success) {
        setOrderData(response.data.order);
        toast.success('Order found successfully!');
      } else {
        setError('Order not found with this tracking number');
        toast.error('Order not found with this tracking number');
      }
    } catch (error) {
      console.error('Tracking error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to track order. Please check your tracking number.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return `GH₵${(price / 100).toFixed(2)}`;
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return '⏳';
      case 'processing':
        return '📦';
      case 'shipped':
        return '🚚';
      case 'delivered':
        return '✅';
      case 'cancelled':
        return '❌';
      default:
        return '📋';
    }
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

  const getTrackingSteps = (status) => {
    const steps = [
      { name: 'Order Placed', status: 'pending' },
      { name: 'Processing', status: 'processing' },
      { name: 'Shipped', status: 'shipped' },
      { name: 'Delivered', status: 'delivered' }
    ];

    const statusOrder = ['pending', 'processing', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(status?.toLowerCase());

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex
    }));
  };

  return (
    <div className="order-tracking-container">
      <div className="tracking-header">
        <h1>Track Your Order</h1>
        <p>Enter your tracking number to get real-time updates on your order status</p>
      </div>

      <div className="tracking-form-container">
        <form onSubmit={handleTrackOrder} className="tracking-form">
          <div className="input-group">
            <input
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="Enter tracking number (e.g., TRK20240911001)"
              className="tracking-input"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !trackingNumber.trim()}
              className="track-button"
            >
              {loading ? 'Tracking...' : 'Track Order'}
            </button>
          </div>
        </form>

        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}
      </div>

      {orderData && (
        <div className="tracking-results">
          <div className="order-summary">
            <h2>Order Summary</h2>
            <div className="summary-grid">
              <div className="summary-item">
                <span className="label">Order ID:</span>
                <span className="value">{orderData.id}</span>
              </div>
              <div className="summary-item">
                <span className="label">Tracking Number:</span>
                <span className="value tracking-number">{orderData.tracking_number}</span>
              </div>
              <div className="summary-item">
                <span className="label">Order Date:</span>
                <span className="value">{new Date(orderData.created_at).toLocaleDateString()}</span>
              </div>
              <div className="summary-item">
                <span className="label">Total Amount:</span>
                <span className="value price">{formatPrice(orderData.total_price)}</span>
              </div>
              <div className="summary-item">
                <span className="label">Payment Status:</span>
                <span className={`value payment-status ${orderData.is_paid ? 'paid' : 'unpaid'}`}>
                  {orderData.is_paid ? 'Paid' : 'Unpaid'}
                </span>
              </div>
            </div>
          </div>

          <div className="tracking-progress">
            <h3>Order Status</h3>
            <div className="current-status">
              <span className="status-icon">{getStatusIcon(orderData.status)}</span>
              <span 
                className="status-text"
                style={{ color: getStatusColor(orderData.status) }}
              >
                {orderData.status?.charAt(0).toUpperCase() + orderData.status?.slice(1)}
              </span>
            </div>

            <div className="progress-steps">
              {getTrackingSteps(orderData.status).map((step, index) => (
                <div 
                  key={index} 
                  className={`progress-step ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}
                >
                  <div className="step-circle">
                    {step.completed ? '✓' : index + 1}
                  </div>
                  <div className="step-label">{step.name}</div>
                  {index < 3 && <div className="step-line"></div>}
                </div>
              ))}
            </div>
          </div>

          {orderData.order_items && orderData.order_items.length > 0 && (
            <div className="order-items">
              <h3>Order Items</h3>
              <div className="items-list">
                {orderData.order_items.map((item, index) => (
                  <div key={index} className="tracking-item">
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
                      <p>Price: {formatPrice(item.price)} each</p>
                    </div>
                    <div className="item-total">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {orderData.shipping_address && (
            <div className="shipping-details">
              <h3>Shipping Address</h3>
              <div className="address-card">
                <p><strong>{orderData.shipping_address.fullName}</strong></p>
                <p>{orderData.shipping_address.address}</p>
                <p>{orderData.shipping_address.city}, {orderData.shipping_address.state}</p>
                <p>{orderData.shipping_address.postalCode}</p>
                <p>{orderData.shipping_address.country}</p>
                {orderData.shipping_address.phone && (
                  <p>Phone: {orderData.shipping_address.phone}</p>
                )}
              </div>
            </div>
          )}

          <div className="tracking-actions">
            <button 
              onClick={() => navigate('/shop')} 
              className="btn-secondary"
            >
              Continue Shopping
            </button>
            <button 
              onClick={() => navigate('/contact')} 
              className="btn-primary"
            >
              Contact Support
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
