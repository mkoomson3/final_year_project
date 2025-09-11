import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config.js';
import './PaymentStatus.css';

const PaymentStatus = ({ orderId, paymentMethod, reference, onStatusUpdate }) => {
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (paymentMethod === 'momo') {
      // Set 10-minute countdown for MoMo
      setTimeLeft(10 * 60); // 10 minutes in seconds
    } else if (paymentMethod === 'bank') {
      // Set 24-hour countdown for Bank Transfer
      setTimeLeft(24 * 60 * 60); // 24 hours in seconds
    }
  }, [paymentMethod]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      setStatus('expired');
      onStatusUpdate?.('expired');
    }
  }, [timeLeft, onStatusUpdate]);

  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const checkPaymentStatus = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Checking payment status for reference:', reference);
      
      // Test server connectivity first
      try {
        const healthCheck = await axios.get(`${API_URL}/health`);
        console.log('✅ Server health:', healthCheck.data);
      } catch (healthError) {
        console.error('❌ Server not accessible:', healthError.message);
        setError('Server not running. Please start the server and try again.');
        return;
      }
      
      const testResponse = await axios.get(`${API_URL}/test/verify/${reference}`);
      console.log('📊 Test verification response:', testResponse.data);
      
      if (testResponse.data.status === 'success' && testResponse.data.data?.status === 'successful') {
        setStatus('paid');
        onStatusUpdate?.('paid', testResponse.data);
      } else {
        setError('Payment is still pending. Please try again in a moment.');
      }
    } catch (error) {
      console.error('❌ Payment verification error:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        response: error.response?.data
      });
      
      if (error.code === 'ECONNREFUSED') {
        setError('Server not running. Please start the server with: node server.js');
      } else {
        const errorMsg = error.response?.data?.message || error.message || 'Failed to check payment status';
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'paid': return 'text-green-600 bg-green-50 border-green-200';
      case 'expired': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'pending': return '⏳';
      case 'paid': return '✅';
      case 'expired': return '❌';
      default: return '❓';
    }
  };

  return (
    <div className={`payment-status-container status-${status} ${timeLeft <= 60 && timeLeft > 0 ? 'countdown-urgent' : ''}`}>
      <div className="payment-status-header">
        <div className="status-info">
          <span className="status-icon">{getStatusIcon()}</span>
          <span className="status-text">{status} Payment</span>
        </div>
        {timeLeft > 0 && (
          <div className="countdown-timer">
            <div className="countdown-label">Expires in:</div>
            <div className="countdown-time">{formatTime(timeLeft)}</div>
          </div>
        )}
      </div>

      <div className="payment-content">
        {status === 'pending' && (
          <>
            <p className="payment-instructions">
              {paymentMethod === 'momo' 
                ? 'Check your phone for the payment prompt and enter your PIN to complete the transaction.'
                : 'Transfer the exact amount to our bank account using the provided details.'
              }
            </p>
            
            <button
              onClick={checkPaymentStatus}
              disabled={loading}
              className="check-status-btn"
            >
              {loading ? '⏳ Checking...' : '🔄 Check Payment Status'}
            </button>
            
            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}
          </>
        )}

        {status === 'paid' && (
          <div className="success-message">
            <div className="success-title">
              <span>🎉</span>
              Payment Confirmed!
            </div>
            <p className="success-description">
              Your order is being processed and you'll receive a confirmation email shortly.
            </p>
          </div>
        )}

        {status === 'expired' && (
          <div className="expired-message">
            <div className="expired-title">
              <span>⏰</span>
              Payment Expired
            </div>
            <p className="expired-description">
              Please place a new order to continue with your purchase.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentStatus;
