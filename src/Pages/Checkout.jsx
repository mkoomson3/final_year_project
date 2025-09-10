import React, { useState } from 'react';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import { clearCart } from '../store/slices/cartSlice';
import PayPalButton from '../Components/PayPalButton';
import { PAYPAL_CLIENT_ID } from '../config';
import './Checkout.css';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: cartItems } = useSelector(state => state.cart);
  const { user } = useSelector(state => state.auth);

  const [selectedPayment, setSelectedPayment] = useState('paypal');
  const [paymentData, setPaymentData] = useState({
    bankName: '',
    accountNumber: '',
    accountName: '',
    momoPhone: '',
    momoNetwork: ''
  });
  const [shippingData, setShippingData] = useState({
    fullName: user?.name || '',
    phoneNumber: '',
    address: '',
    city: '',
    region: '',
    additionalInfo: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const validatePaymentData = () => {
    if (selectedPayment === 'bank') {
      return paymentData.bankName && paymentData.accountNumber && paymentData.accountName;
    }
    if (selectedPayment === 'momo') {
      return paymentData.momoPhone && paymentData.momoNetwork;
    }
    return true;
  };

  const validateShippingData = () => {
    // Check if all required fields are filled
    if (!shippingData.fullName || !shippingData.phoneNumber || !shippingData.address || !shippingData.city || !shippingData.region) {
      return false;
    }
    
    // Validate name (only letters and spaces)
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(shippingData.fullName.trim())) {
      alert('Please enter a valid name (letters and spaces only)');
      return false;
    }
    
    // Validate phone number (Ghana format)
    const phoneRegex = /^(\+233|0)[2-5][0-9]{8}$/;
    if (!phoneRegex.test(shippingData.phoneNumber.replace(/\s/g, ''))) {
      alert('Please enter a valid Ghana phone number (e.g., 0241234567 or +233241234567)');
      return false;
    }
    
    return true;
  };

  const handlePayPalSuccess = (paymentData) => {
    dispatch(clearCart());
    navigate('/order-confirmation', {
      state: {
        orderId: paymentData.orderId,
        paymentMethod: 'paypal',
        paymentDetails: paymentData
      }
    });
  };

  const handlePayPalError = (error) => {
    console.error('PayPal payment failed:', error);
    alert('PayPal payment failed. Please try again.');
    setIsLoading(false);
  };

  const handleCheckout = async () => {
    if (!validateShippingData()) {
      alert('Please complete all required shipping information.');
      return;
    }
    
    if (!validatePaymentData()) {
      alert('Please complete all required payment fields.');
      return;
    }

    // Check if user is logged in
    if (!user || !user.token) {
      alert('Please log in to complete your purchase.');
      navigate('/login');
      return;
    }

    setIsLoading(true);
    try {
      let response;

      if (selectedPayment === 'bank') {
        alert('Please send the money to the provided account and click OK.');
        response = await axios.post('/api/payments/bank/initiate', {
          items: cartItems,
          amount: total,
          bankName: paymentData.bankName,
          accountNumber: paymentData.accountNumber,
          accountName: paymentData.accountName,
          shippingAddress: shippingData
        }, {
          headers: { Authorization: `Bearer ${user.token}` }
        });

      } else if (selectedPayment === 'momo') {
        response = await axios.post('/api/payments/momo/initiate', {
          items: cartItems,
          amount: total,
          phoneNumber: paymentData.momoPhone,
          network: paymentData.momoNetwork,
          shippingAddress: shippingData
        }, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        
        // Only show success message if API call succeeds
        if (response.data.status === 'pending' || response.data.reference) {
          alert('You will receive a prompt on your phone shortly. Enter your MoMo PIN to approve the transaction.');
        }
      }

      if (response) {
        dispatch(clearCart());
        navigate('/order-confirmation', {
          state: {
            orderId: response.data.orderId,
            paymentMethod: selectedPayment,
            paymentDetails: response.data
          }
        });
      }

    } catch (error) {
      console.error('Payment failed:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      // More specific error messages
      let errorMessage = 'Error processing payment. Please try again.';
      if (error.response?.status === 401) {
        errorMessage = 'Authentication failed. Please log in again.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response?.data?.message || 'Invalid payment details. Please check your information.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Server error. Please try again or contact support.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <div className="checkout-inner">
        <h2>Secure Checkout</h2>

        {/* Shipping Information Section */}
        <div className="shipping-section">
          <h3>Delivery Information</h3>
          <div className="shipping-form">
            <div className="form-row">
              <div className="form-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={shippingData.fullName}
                  onChange={(e) => {
                    // Only allow letters and spaces
                    const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                    setShippingData({ ...shippingData, fullName: value });
                  }}
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div className="form-field">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={shippingData.phoneNumber}
                  onChange={(e) => {
                    // Format and validate phone number
                    let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
                    
                    // Handle +233 format
                    if (value.startsWith('233')) {
                      value = '+233' + value.slice(3);
                    } else if (value.startsWith('0')) {
                      // Keep 0 format as is
                    } else if (value.length > 0 && !value.startsWith('0')) {
                      // Add 0 prefix for local numbers
                      value = '0' + value;
                    }
                    
                    // Limit length
                    if (value.startsWith('+233')) {
                      value = value.slice(0, 13); // +233xxxxxxxxx
                    } else {
                      value = value.slice(0, 10); // 0xxxxxxxxx
                    }
                    
                    setShippingData({ ...shippingData, phoneNumber: value });
                  }}
                  placeholder="0241234567 or +233241234567"
                  required
                />
                <small style={{color: '#666', fontSize: '12px'}}>
                  Format: 0XXXXXXXXX or +233XXXXXXXXX
                </small>
              </div>
            </div>
            
            <div className="form-field">
              <label>Delivery Address *</label>
              <input
                type="text"
                value={shippingData.address}
                onChange={(e) => setShippingData({ ...shippingData, address: e.target.value })}
                placeholder="House number, street name, area"
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-field">
                <label>City *</label>
                <input
                  type="text"
                  value={shippingData.city}
                  onChange={(e) => setShippingData({ ...shippingData, city: e.target.value })}
                  placeholder="e.g. Accra, Kumasi"
                  required
                />
              </div>
              <div className="form-field">
                <label>Region *</label>
                <select
                  value={shippingData.region}
                  onChange={(e) => setShippingData({ ...shippingData, region: e.target.value })}
                  required
                >
                  <option value="">Select Region</option>
                  <option value="Greater Accra">Greater Accra</option>
                  <option value="Ashanti">Ashanti</option>
                  <option value="Central">Central</option>
                  <option value="Eastern">Eastern</option>
                  <option value="Northern">Northern</option>
                  <option value="Upper East">Upper East</option>
                  <option value="Upper West">Upper West</option>
                  <option value="Volta">Volta</option>
                  <option value="Western">Western</option>
                  <option value="Western North">Western North</option>
                  <option value="Brong Ahafo">Brong Ahafo</option>
                  <option value="Bono East">Bono East</option>
                  <option value="Ahafo">Ahafo</option>
                  <option value="Savannah">Savannah</option>
                  <option value="North East">North East</option>
                  <option value="Oti">Oti</option>
                </select>
              </div>
            </div>
            
            <div className="form-field">
              <label>Additional Information (Optional)</label>
              <textarea
                value={shippingData.additionalInfo}
                onChange={(e) => setShippingData({ ...shippingData, additionalInfo: e.target.value })}
                placeholder="Landmarks, special delivery instructions, etc."
                rows="3"
              />
            </div>
          </div>
        </div>

        <div className="payment-method-section">
          <label>Select Payment Method:</label>
          <select
            value={selectedPayment}
            onChange={(e) => setSelectedPayment(e.target.value)}
          >
            <option value="paypal">💳 PayPal</option>
            <option value="bank">🏦 Bank Transfer</option>
            <option value="momo">📱 Mobile Money</option>
          </select>
        </div>

        {selectedPayment === 'bank' && (
          <div className="payment-details-section bank-details">
            <h3>Bank Transfer Details</h3>
            
            <div className="form-field">
              <label>Bank Name</label>
              <select
                value={paymentData.bankName}
                onChange={(e) => setPaymentData({ ...paymentData, bankName: e.target.value })}
              >
                <option value="">Select your bank</option>
                <option value="GCB Bank">GCB Bank</option>
                <option value="Ecobank Ghana">Ecobank Ghana</option>
                <option value="Standard Chartered Bank">Standard Chartered Bank</option>
                <option value="Barclays Bank">Barclays Bank</option>
                <option value="CAL Bank">CAL Bank</option>
                <option value="UMB Bank">UMB Bank</option>
                <option value="ADB Bank">ADB Bank</option>
                <option value="Fidelity Bank">Fidelity Bank</option>
                <option value="Republic Bank">Republic Bank</option>
                <option value="Access Bank">Access Bank</option>
                <option value="GT Bank">GT Bank</option>
                <option value="Zenith Bank">Zenith Bank</option>
                <option value="Stanbic Bank">Stanbic Bank</option>
                <option value="Prudential Bank">Prudential Bank</option>
                <option value="First National Bank">First National Bank</option>
                <option value="Societe Generale Ghana">Societe Generale Ghana</option>
                <option value="Universal Merchant Bank">Universal Merchant Bank</option>
              </select>
            </div>

            <div className="form-field">
              <label>Account Number</label>
              <input
                type="text"
                value={paymentData.accountNumber}
                onChange={(e) => setPaymentData({ ...paymentData, accountNumber: e.target.value.replace(/\D/g, '') })}
                placeholder="1234567890123456"
                maxLength="16"
              />
              <div className="field-hint">10-16 digits only</div>
            </div>

            <div className="form-field">
              <label>Account Holder Name</label>
              <input
                type="text"
                value={paymentData.accountName}
                onChange={(e) => setPaymentData({ ...paymentData, accountName: e.target.value })}
                placeholder="John Doe"
              />
            </div>

            <div className="info-box">
              <p><strong>How it works:</strong></p>
              <ul>
                <li>After placing your order, you'll receive our bank details</li>
                <li>Transfer the exact amount using the provided reference</li>
                <li>Payment verification takes 2-4 hours during business hours</li>
                <li>You'll receive confirmation once payment is verified</li>
              </ul>
            </div>
          </div>
        )}

        {selectedPayment === 'momo' && (
          <div className="payment-details-section momo-details">
            <h3>Mobile Money Payment</h3>
            
            <div className="form-field">
              <label>Mobile Money Number</label>
              <input
                type="tel"
                value={paymentData.momoPhone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setPaymentData({ ...paymentData, momoPhone: value });
                }}
                placeholder="0241234567 or +233241234567"
                maxLength="13"
              />
              <div className="field-hint">Format: 0XXXXXXXXX or +233XXXXXXXXX</div>
            </div>

            <div className="form-field">
              <label>Network Provider</label>
              <select
                value={paymentData.momoNetwork}
                onChange={(e) => setPaymentData({ ...paymentData, momoNetwork: e.target.value })}
              >
                <option value="">Select Network</option>
                <option value="MTN">📱 MTN Mobile Money</option>
                <option value="Vodafone">📱 Vodafone Cash</option>
                <option value="AirtelTigo">📱 AirtelTigo Money</option>
              </select>
            </div>

            <div className="info-box">
              <p><strong>How it works:</strong></p>
              <ul>
                <li>You'll receive a payment prompt on your phone</li>
                <li>Enter your Mobile Money PIN to approve</li>
                <li>Payment expires in 10 minutes</li>
                <li>Ensure you have sufficient balance</li>
              </ul>
            </div>
          </div>
        )}

        {selectedPayment === 'paypal' && PAYPAL_CLIENT_ID && (
          <div className="payment-details-section paypal-section">
            <h3>PayPal Payment</h3>
            <PayPalScriptProvider options={{
              "client-id": PAYPAL_CLIENT_ID,
              currency: "USD"
            }}>
              <PayPalButton
                cartItems={cartItems}
                total={total}
                onSuccess={handlePayPalSuccess}
                onError={handlePayPalError}
              />
            </PayPalScriptProvider>
          </div>
        )}

        {selectedPayment === 'paypal' && !PAYPAL_CLIENT_ID && (
          <div className="payment-details-section paypal-warning">
            <h3>PayPal Configuration Required</h3>
            <div className="info-box">
              <p>PayPal is not configured. Please add REACT_APP_PAYPAL_CLIENT_ID to your environment variables.</p>
            </div>
          </div>
        )}

        {selectedPayment !== 'paypal' && (
          <button
            onClick={handleCheckout}
            disabled={isLoading}
            className="checkout-btn"
          >
            {isLoading ? '⏳ Processing...' : '🛒 Place Order'}
          </button>
        )}
      </div>
    </div>
  );
};

export default Checkout;
