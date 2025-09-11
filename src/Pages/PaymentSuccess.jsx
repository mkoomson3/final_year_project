import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { API_URL } from '../config';
import { toast } from 'react-toastify';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const reference = searchParams.get('reference');

  useEffect(() => {
    // Check if order details were passed from checkout
    if (location.state?.orderId) {
      fetchOrderDetails(location.state.orderId);
    } else if (reference) {
      verifyPayment();
    } else {
      setLoading(false);
      toast.error('No payment reference found');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference, location.state]);

  const fetchOrderDetails = async (orderId) => {
    try {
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
        toast.success('Order completed successfully!');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      toast.error('Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const verifyPayment = async () => {
    try {
      const response = await axios.get(`${API_URL}/payments/verify/${reference}`);
      
      if (response.data.success) {
        setOrder(response.data.order);
        toast.success('Payment verified successfully!');
      } else {
        toast.error('Payment verification failed');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      toast.error('Failed to verify payment');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueShopping = () => {
    navigate('/');
  };

  const handleViewOrders = () => {
    navigate('/profile');
  };

  const handleViewOrderDetails = () => {
    if (order?.id) {
      navigate(`/orders/${order.id}`);
    }
  };

  const formatPrice = (price) => {
    return `GH₵${(price / 100).toFixed(2)}`;
  };

  if (loading) {
    return (
      <div className="payment-status-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Verifying your payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-success-container">
      <div className="payment-success-card">
        <div className="success-icon">
          ✅
        </div>
        
        <h1>Payment Successful!</h1>
        
        {order && (
          <div className="order-details">
            <h3>Order Details</h3>
            <div className="detail-row">
              <span>Order ID:</span>
              <span>{order.id}</span>
            </div>
            {order.tracking_number && (
              <div className="detail-row">
                <span>Tracking Number:</span>
                <span className="tracking-number">{order.tracking_number}</span>
              </div>
            )}
            <div className="detail-row">
              <span>Reference:</span>
              <span>{reference || 'N/A'}</span>
            </div>
            <div className="detail-row">
              <span>Amount:</span>
              <span>{formatPrice(order.total_price || 0)}</span>
            </div>
            <div className="detail-row">
              <span>Status:</span>
              <span className="status-badge">{order.status}</span>
            </div>
          </div>
        )}

        <div className="success-message">
          <p>Thank you for your purchase! Your order has been confirmed and will be processed shortly.</p>
          <p>You will receive an email confirmation with tracking details.</p>
        </div>

        <div className="action-buttons">
          {order && (
            <button onClick={handleViewOrderDetails} className="btn-primary">
              View Order Details
            </button>
          )}
          <button onClick={handleViewOrders} className="btn-secondary">
            View My Orders
          </button>
          <button onClick={handleContinueShopping} className="btn-secondary">
            Continue Shopping
          </button>
        </div>
      </div>
      
      <style jsx>{`
        .payment-success-container {
          min-height: 80vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background-color: #f5f5f5;
        }
        
        .payment-success-card {
          background: white;
          border-radius: 12px;
          padding: 40px;
          max-width: 500px;
          width: 100%;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        
        .success-icon {
          font-size: 4rem;
          margin-bottom: 20px;
        }
        
        h1 {
          color: #00C853;
          margin-bottom: 30px;
          font-size: 2rem;
        }
        
        .order-details {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
          text-align: left;
        }
        
        .order-details h3 {
          margin-bottom: 15px;
          color: #333;
        }
        
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          padding: 5px 0;
        }
        
        .detail-row span:first-child {
          font-weight: 600;
          color: #666;
        }

        .tracking-number {
          font-family: 'Courier New', monospace;
          background: #e3f2fd;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
        }
        
        .status-badge {
          background: #e8f5e8;
          color: #2e7d32;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.9rem;
          text-transform: capitalize;
        }
        
        .success-message {
          margin: 20px 0;
          color: #666;
          line-height: 1.6;
        }
        
        .action-buttons {
          display: flex;
          gap: 10px;
          margin-top: 30px;
          flex-wrap: wrap;
        }
        
        .btn-primary, .btn-secondary {
          flex: 1;
          min-width: 150px;
          padding: 12px 20px;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-primary {
          background: #00C853;
          color: white;
        }
        
        .btn-primary:hover {
          background: #00A843;
        }
        
        .btn-secondary {
          background: #f5f5f5;
          color: #333;
          border: 1px solid #ddd;
        }
        
        .btn-secondary:hover {
          background: #e0e0e0;
        }
        
        .loading-spinner {
          text-align: center;
          padding: 40px;
        }
        
        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #00C853;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @media (max-width: 600px) {
          .payment-success-card {
            padding: 20px;
          }
          
          .action-buttons {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default PaymentSuccess;
