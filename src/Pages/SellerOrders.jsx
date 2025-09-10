import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchSellerOrders, updateOrderStatus } from '../store/slices/sellerSlice';
import './SellerOrders.css';

const SellerOrders = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector(state => state.seller);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });

  useEffect(() => {
    dispatch(fetchSellerOrders());
  }, [dispatch]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await dispatch(updateOrderStatus({ orderId, status: newStatus })).unwrap();
      // Refresh orders after status update
      dispatch(fetchSellerOrders());
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  const handleDateRangeChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    const matchesDate = (!dateRange.start || new Date(order.createdAt) >= new Date(dateRange.start)) &&
                       (!dateRange.end || new Date(order.createdAt) <= new Date(dateRange.end));
    return matchesSearch && matchesStatus && matchesDate;
  });

  if (loading) {
    return (
      <div className="seller-orders-loading">
        <div className="loading-spinner"></div>
        <p>Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="seller-orders-error">
        <i className="fas fa-exclamation-circle"></i>
        <p>{error}</p>
        <button onClick={() => dispatch(fetchSellerOrders())}>
          Try Again
        </button>
      </div>
    );
  }

  const stats = {
    total: orders.length,
    pending: orders.filter(order => order.status === 'pending').length,
    today: orders.filter(order => {
      const today = new Date();
      const orderDate = new Date(order.createdAt);
      return orderDate.toDateString() === today.toDateString();
    }).length
  };

  return (
    <div className="seller-orders">
      <div className="orders-header">
        <h1>Order Management</h1>
        <div className="orders-stats">
          <div className="stat-card">
            <i className="fas fa-shopping-cart"></i>
            <div className="stat-info">
              <h3>Total Orders</h3>
              <p>{stats.total}</p>
            </div>
          </div>
          <div className="stat-card">
            <i className="fas fa-clock"></i>
            <div className="stat-info">
              <h3>Pending Orders</h3>
              <p>{stats.pending}</p>
            </div>
          </div>
          <div className="stat-card">
            <i className="fas fa-calendar-day"></i>
            <div className="stat-info">
              <h3>Today's Orders</h3>
              <p>{stats.today}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="orders-controls">
        <div className="search-bar">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>

        <div className="filters">
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <div className="date-range">
            <input
              type="date"
              name="start"
              value={dateRange.start}
              onChange={handleDateRangeChange}
              placeholder="Start Date"
            />
            <input
              type="date"
              name="end"
              value={dateRange.end}
              onChange={handleDateRangeChange}
              placeholder="End Date"
            />
          </div>
        </div>
      </div>

      <div className="orders-list">
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
            <div key={order._id} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <h3>Order #{order._id}</h3>
                  <p className="order-date">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="order-status">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className={`status-select ${order.status}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="order-details">
                <div className="customer-info">
                  <h4>Customer Information</h4>
                  <p><strong>Name:</strong> {order.user.name}</p>
                  <p><strong>Email:</strong> {order.user.email}</p>
                  <p><strong>Phone:</strong> {order.shippingAddress.phone}</p>
                </div>

                <div className="shipping-info">
                  <h4>Shipping Address</h4>
                  <p>{order.shippingAddress.address}</p>
                  <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                  <p>{order.shippingAddress.country}</p>
                </div>

                <div className="order-items">
                  <h4>Order Items</h4>
                  {order.orderItems.map(item => (
                    <div key={item._id} className="order-item">
                      <img src={item.image} alt={item.name} />
                      <div className="item-details">
                        <p className="item-name">{item.name}</p>
                        <p className="item-quantity">Qty: {item.quantity}</p>
                        <p className="item-price">${item.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-summary">
                  <div className="summary-row">
                    <span>Subtotal:</span>
                    <span>${order.itemsPrice.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping:</span>
                    <span>${order.shippingPrice.toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Tax:</span>
                    <span>${order.taxPrice.toFixed(2)}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total:</span>
                    <span>${order.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="order-actions">
                <button 
                  className="view-details-btn"
                  onClick={() => navigate(`/seller/orders/${order._id}`)}
                >
                  <i className="fas fa-eye"></i>
                  View Details
                </button>
                <button 
                  className="print-invoice-btn"
                  onClick={() => window.print()}
                >
                  <i className="fas fa-print"></i>
                  Print Invoice
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-orders">
            <i className="fas fa-shopping-cart"></i>
            <p>No orders found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerOrders; 