import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart } from '../store/slices/cartSlice';
import PaystackPop from '@paystack/inline-js';
import { API_URL, PAYSTACK_PUBLIC_KEY } from '../config';
import axios from 'axios';
import { toast } from 'react-toastify';
import SavedAddresses from '../Components/SavedAddresses';
import './Checkout.css';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: cartItems } = useSelector(state => state.cart);
  const { user } = useSelector(state => state.auth);

  const [shippingData, setShippingData] = useState({
    fullName: user?.name || '',
    phoneNumber: '',
    address: '',
    city: '',
    region: '',
    additionalInfo: ''
  });
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Debug effect to log cart state
  useEffect(() => {
    console.log('🛒 Checkout Debug:');
    console.log('Cart items:', cartItems);
    console.log('Total:', total);
    console.log('User:', user);
  }, [cartItems, total, user]);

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

  const initializePayment = async () => {
    try {
      setIsLoading(true);

      // Debug logging
      console.log('🔍 Payment initialization debug:');
      console.log('Total:', total);
      console.log('User email:', user?.email);
      console.log('Cart items:', cartItems);
      console.log('User object:', user);

      // Validate required data with specific error messages
      if (!user) {
        throw new Error('Please log in to complete your purchase');
      }
      
      if (!user.email) {
        throw new Error('Your account is missing an email address. Please update your profile.');
      }
      
      if (!cartItems || cartItems.length === 0) {
        throw new Error('Your cart is empty. Please add items before checkout.');
      }
      
      if (!total || total <= 0) {
        throw new Error('Invalid cart total. Please refresh and try again.');
      }

      const billingInfo = {
        firstName: shippingData.fullName.split(' ')[0] || '',
        lastName: shippingData.fullName.split(' ').slice(1).join(' ') || '',
        email: user.email, // Use authenticated user's email
        phone: shippingData.phoneNumber,
        address: shippingData.address,
        city: shippingData.city,
        state: shippingData.region,
        country: 'Ghana'
      };

      console.log('📧 Using user email for payment:', user.email);

      // Initialize payment on backend using user's profile email
      const response = await axios.post(
        `${API_URL}/payments/initialize`,
        {
          email: user.email, // Use authenticated user's email from profile
          amount: total,
          items: cartItems,
          billingInfo
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message || 'Payment initialization failed');
      }

      const { access_code, reference, orderId } = response.data;

      // Create Paystack popup
      const popup = new PaystackPop();
      
      // Resume transaction with access code
      popup.resumeTransaction(access_code, {
        onSuccess: async (transaction) => {
          console.log('✅ Payment successful:', transaction);
          
          // Verify payment on backend
          try {
            const verifyResponse = await axios.get(
              `${API_URL}/payments/verify/${reference}`,
              {
                headers: {
                  Authorization: `Bearer ${user?.token}`,
                }
              }
            );
            
            if (verifyResponse.data.success) {
              toast.success('Payment completed successfully!');
              dispatch(clearCart());
              
              // Navigate to order details page
              const orderId = verifyResponse.data.order.id;
              navigate(`/orders/${orderId}`, {
                state: {
                  paymentMethod: 'paystack',
                  paymentDetails: verifyResponse.data,
                  fromCheckout: true
                }
              });
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (verifyError) {
            console.error('❌ Payment verification error:', verifyError);
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        onCancel: () => {
          console.log('❌ Payment cancelled');
          toast.info('Payment cancelled');
          setIsLoading(false);
        },
        onError: (error) => {
          console.error('❌ Payment error:', error);
          toast.error('Payment failed. Please try again.');
          setIsLoading(false);
        }
      });

    } catch (error) {
      console.error('❌ Payment initialization error:', error);
      toast.error(error.response?.data?.message || error.message || 'Payment initialization failed');
      setIsLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!validateShippingData()) {
      alert('Please complete all required shipping information.');
      return;
    }

    // Check if user is logged in and has valid email
    if (!user || !user.token) {
      alert('Please log in to complete your purchase.');
      navigate('/login');
      return;
    }

    if (!user.email) {
      alert('Your account is missing an email address. Please update your profile before checkout.');
      navigate('/profile');
      return;
    }

    if (!PAYSTACK_PUBLIC_KEY) {
      alert('Payment service is not configured. Please contact support.');
      return;
    }

    // Initialize payment directly
    await initializePayment();
  };

  const handleAddressSelect = (address) => {
    setSelectedAddressId(address.id);
    setShippingData({
      fullName: address.full_name,
      phoneNumber: address.phone || '',
      address: address.address,
      city: address.city,
      region: address.state || '',
      additionalInfo: ''
    });
  };

  // Early authentication check
  if (!user) {
    return (
      <div className="checkout-container">
        <div className="checkout-inner">
          <h2>Authentication Required</h2>
          <p>Please log in to access the checkout page.</p>
          <button onClick={() => navigate('/login')} className="checkout-btn">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!user.email) {
    return (
      <div className="checkout-container">
        <div className="checkout-inner">
          <h2>Profile Incomplete</h2>
          <p>Your account is missing an email address. Please update your profile before checkout.</p>
          <button onClick={() => navigate('/profile')} className="checkout-btn">
            Update Profile
          </button>
        </div>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="checkout-container">
        <div className="checkout-inner">
          <h2>Empty Cart</h2>
          <p>Your cart is empty. Please add some items before checkout.</p>
          <button onClick={() => navigate('/shop')} className="checkout-btn">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <div className="checkout-inner">
        <h2>Secure Checkout</h2>

        {/* User Information Section */}
        <div className="user-info-section">
          <h3>Account Information</h3>
          <div className="user-details">
            <div className="user-detail">
              <span className="label">Email:</span>
              <span className="value">{user?.email}</span>
            </div>
            <div className="user-detail">
              <span className="label">Name:</span>
              <span className="value">{user?.name}</span>
            </div>
          </div>
        </div>

        {/* Shipping Information Section */}
        <div className="shipping-section">
          <h3>Delivery Information</h3>
          
          {/* Saved Addresses */}
          <SavedAddresses 
            onSelectAddress={handleAddressSelect}
            selectedAddressId={selectedAddressId}
          />
          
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

        {/* Saved Addresses Section */}
        <div className="saved-addresses-section">
          <h3>Saved Addresses</h3>
          <SavedAddresses onSelectAddress={handleAddressSelect} />
        </div>

        {/* Order Summary */}
        <div className="order-summary-section">
          <h3>Order Summary</h3>
          <div className="order-items">
            {cartItems.map((item, index) => (
              <div key={index} className="order-item">
                <span>{item.name} x {item.quantity}</span>
                <span>GH₵ {(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="order-total">
            <strong>Total: GH₵ {total.toFixed(2)}</strong>
          </div>
        </div>

        {/* Place Order Button */}
        <button
          onClick={handlePlaceOrder}
          disabled={isLoading}
          className="checkout-btn"
        >
          {isLoading ? '⏳ Processing...' : '🛒 Place Order'}
        </button>
      </div>
    </div>
  );
};

export default Checkout;
