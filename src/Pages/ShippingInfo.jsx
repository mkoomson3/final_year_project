import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setShippingInfo } from '../store/slices/cartSlice';
import './ShippingInfo.css';

const ShippingInfo = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [user, items, navigate]);

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phoneNumber: '',
    address: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      dispatch(setShippingInfo(formData));
      navigate('/checkout');
    } catch (error) {
      console.error('Error saving shipping info:', error);
      // You might want to show an error message to the user here
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="shipping-info-container">
      <h2>Shipping Information</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="fullName">Full Name</label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label htmlFor="phoneNumber">Phone Number</label>
          <input
            type="tel"
            id="phoneNumber"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleChange}
            required
            placeholder="For delivery updates"
          />
        </div>
        <div>
          <label htmlFor="address">Delivery Address</label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            placeholder="Street address, building, etc."
          />
        </div>
        <button type="submit">Continue to Checkout</button>
      </form>
    </div>
  );
};

export default ShippingInfo; 