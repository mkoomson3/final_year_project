import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import PaymentStatus from '../Components/PaymentStatus';
import './OrderConfirmation.css';

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { items: cartItems } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const [paymentStatus, setPaymentStatus] = useState('pending');

  // Get order details from location state
  const orderDetails = location.state;

  useEffect(() => {
    if (!orderDetails || !orderDetails.orderId || !orderDetails.paymentMethod) {
      navigate('/', { replace: true });
      return;
    }

    if (cartItems && cartItems.length > 0) {
      toast.error('There was an issue with your order. Please try again.');
      navigate('/cart', { replace: true });
      return;
    }

    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    window.history.pushState(null, '', window.location.href);
    window.onpopstate = function () {
      window.history.pushState(null, '', window.location.href);
    };
  }, [orderDetails, cartItems, user, navigate]);

  if (!orderDetails || !orderDetails.orderId || !orderDetails.paymentMethod) {
    return null;
  }

  const handleContinueShopping = () => {
    navigate('/', { replace: true });
  };

  const handlePaymentStatusUpdate = (status, data) => {
    setPaymentStatus(status);
    if (status === 'paid') {
      toast.success('Payment confirmed! Your order is being processed.');
    } else if (status === 'expired') {
      toast.error('Payment expired. Please place a new order.');
    }
  };

  const renderPaymentDetails = () => {
    const { paymentMethod, paymentDetails } = orderDetails;
    if (!paymentDetails) return null;

    // For MoMo and Bank transfers, show the new PaymentStatus component
    if (paymentMethod === 'momo' || paymentMethod === 'bank') {
      return (
        <div className="payment-details">
          <h3>{paymentMethod === 'momo' ? 'Mobile Money Payment' : 'Bank Transfer Payment'}</h3>
          
          {paymentMethod === 'bank' && paymentDetails.companyBankDetails && (
            <div className="mb-4 p-4 bg-gray-50 border rounded">
              <h4 className="font-medium mb-2">Transfer to:</h4>
              <p><strong>Bank:</strong> {paymentDetails.companyBankDetails.bankName}</p>
              <p><strong>Account Number:</strong> {paymentDetails.companyBankDetails.accountNumber}</p>
              <p><strong>Account Name:</strong> {paymentDetails.companyBankDetails.accountName}</p>
              <p><strong>Branch:</strong> {paymentDetails.companyBankDetails.branch}</p>
              <p><strong>Reference:</strong> {paymentDetails.reference}</p>
            </div>
          )}

          <PaymentStatus
            orderId={orderDetails.orderId}
            paymentMethod={paymentMethod}
            reference={paymentDetails.reference}
            onStatusUpdate={handlePaymentStatusUpdate}
          />
        </div>
      );
    }

    // For PayPal, show simple confirmation
    if (paymentMethod === 'paypal') {
      return (
        <div className="payment-details">
          <h3>PayPal Payment</h3>
          <div className="p-4 bg-green-50 border border-green-200 rounded">
            <p className="text-green-800">✅ PayPal payment completed successfully!</p>
            <p className="text-sm text-green-600 mt-1">Your order is being processed.</p>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="order-confirmation">
      <div className="confirmation-container">
        <div className="success-icon">✓</div>
        <h1>Order Confirmed!</h1>
        <p>Thank you for your purchase.</p>

        <div className="order-details">
          <h3>Order Information</h3>
          <p><strong>Order ID:</strong> {orderDetails.orderId}</p>
          <p><strong>Payment Method:</strong> {orderDetails.paymentMethod}</p>
          <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
        </div>

        {renderPaymentDetails()}

        <div className="confirmation-actions">
          <button className="continue-shopping" onClick={handleContinueShopping}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
