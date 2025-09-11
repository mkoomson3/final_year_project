import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { API_URL } from '../config';
import { toast } from 'react-toastify';
import './SavedAddresses.css';

const SavedAddresses = ({ onSelectAddress, selectedAddressId }) => {
  const { user } = useSelector((state) => state.auth);
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    label: '',
    fullName: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Ghana',
    phone: ''
  });

  useEffect(() => {
    if (user) {
      fetchAddresses();
    }
  }, [user]); // Remove fetchAddresses from dependency array

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/users/addresses`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });

      if (response.data.success) {
        setAddresses(response.data.addresses || []);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      toast.error('Failed to load saved addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.label || !formData.fullName || !formData.address || !formData.city) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(
        `${API_URL}/users/addresses`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        toast.success('Address saved successfully!');
        setAddresses(prev => [...prev, response.data.address]);
        setFormData({
          label: '',
          fullName: '',
          address: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'Ghana',
          phone: ''
        });
        setShowForm(false);
      }
    } catch (error) {
      console.error('Error saving address:', error);
      toast.error(error.response?.data?.message || 'Failed to save address');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this address?')) {
      return;
    }

    try {
      setLoading(true);
      const response = await axios.delete(`${API_URL}/users/addresses/${addressId}`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });

      if (response.data.success) {
        toast.success('Address deleted successfully!');
        setAddresses(prev => prev.filter(addr => addr.id !== addressId));
      }
    } catch (error) {
      console.error('Error deleting address:', error);
      toast.error('Failed to delete address');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAddress = (address) => {
    if (onSelectAddress) {
      onSelectAddress(address);
    }
  };

  return (
    <div className="saved-addresses">
      <div className="addresses-header">
        <h3>Saved Addresses</h3>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="add-address-btn"
          disabled={loading}
        >
          {showForm ? 'Cancel' : '+ Add New Address'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="address-form">
          <div className="form-row">
            <div className="form-group">
              <label>Address Label *</label>
              <input
                type="text"
                name="label"
                value={formData.label}
                onChange={handleInputChange}
                placeholder="e.g., Home, Office, etc."
                required
              />
            </div>
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="Enter full name"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Address *</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Enter street address"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City *</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="Enter city"
                required
              />
            </div>
            <div className="form-group">
              <label>State/Region</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                placeholder="Enter state or region"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Postal Code</label>
              <input
                type="text"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleInputChange}
                placeholder="Enter postal code"
              />
            </div>
            <div className="form-group">
              <label>Country</label>
              <select
                name="country"
                value={formData.country}
                onChange={handleInputChange}
              >
                <option value="Ghana">Ghana</option>
                <option value="Nigeria">Nigeria</option>
                <option value="Kenya">Kenya</option>
                <option value="South Africa">South Africa</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="Enter phone number"
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => setShowForm(false)}
              className="btn-cancel"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-save"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </form>
      )}

      <div className="addresses-list">
        {loading && addresses.length === 0 ? (
          <div className="loading">Loading addresses...</div>
        ) : addresses.length === 0 ? (
          <div className="no-addresses">
            <p>No saved addresses yet. Add one above to save time on future orders.</p>
          </div>
        ) : (
          addresses.map((address) => (
            <div 
              key={address.id} 
              className={`address-card ${selectedAddressId === address.id ? 'selected' : ''}`}
              onClick={() => handleSelectAddress(address)}
            >
              <div className="address-header">
                <span className="address-label">{address.label}</span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(address.id);
                  }}
                  className="delete-btn"
                  disabled={loading}
                >
                  ×
                </button>
              </div>
              <div className="address-content">
                <p><strong>{address.fullName}</strong></p>
                <p>{address.address}</p>
                <p>{address.city}{address.state && `, ${address.state}`}</p>
                <p>{address.postalCode && `${address.postalCode}, `}{address.country}</p>
                {address.phone && <p>Phone: {address.phone}</p>}
              </div>
              {selectedAddressId === address.id && (
                <div className="selected-indicator">✓ Selected</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SavedAddresses;
