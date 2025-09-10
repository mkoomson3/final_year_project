import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AdminProfile from '../components/AdminProfile';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    orders: 0,
    revenue: 0,
  });

  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user || !user.isAdmin) {
      navigate('/login');
    } else {
      fetchStats();
      fetchOrders();
    }
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/api/admin/stats', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setStats(data);
    } catch (err) {
      console.error('Error fetching stats', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/api/admin/orders', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders', err);
    }
  };

  const handleVerify = async (orderId) => {
    if (!window.confirm('Confirm you want to manually verify this Bank Transfer payment?')) return;
    try {
      await axios.put(`/api/admin/orders/${orderId}/verify`, {}, {
        headers: { Authorization: `Bearer ${user.token}` },
      });

      setOrders(prev =>
        prev.map(order =>
          order._id === orderId
            ? { ...order, isVerified: true, paymentStatus: 'Verified' }
            : order
        )
      );
    } catch (err) {
      alert('Failed to verify order');
      console.error(err);
    }
  };

  const renderDashboard = () => (
    <div className="dashboard-stats">
      <h2 className="text-2xl font-semibold mb-4">Welcome, {user?.name}!</h2>
      <div className="stats-grid">
        <div className="stat-card"><h3>Total Users</h3><p>{stats.users}</p></div>
        <div className="stat-card"><h3>Total Products</h3><p>{stats.products}</p></div>
        <div className="stat-card"><h3>Total Orders</h3><p>{stats.orders}</p></div>
        <div className="stat-card"><h3>Total Revenue</h3><p>₵{stats.revenue.toFixed(2)}</p></div>
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="p-4 overflow-x-auto">
      <h2 className="text-xl font-semibold mb-4">Payment Verification (Bank Transfer Only)</h2>
      <table className="min-w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border">Order ID</th>
            <th className="p-2 border">User</th>
            <th className="p-2 border">Method</th>
            <th className="p-2 border">Status</th>
            <th className="p-2 border">Verify</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order._id} className={order.isVerified ? 'bg-green-50' : ''}>
              <td className="p-2 border">{order._id}</td>
              <td className="p-2 border">{order.user?.email}</td>
              <td className="p-2 border capitalize">{order.paymentMethod}</td>
              <td className="p-2 border">{order.paymentStatus}</td>
              <td className="p-2 border text-center">
                {order.paymentMethod === 'bank' && !order.isVerified ? (
                  <button
                    onClick={() => handleVerify(order._id)}
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                  >
                    Verify
                  </button>
                ) : order.isVerified ? (
                  '✔️'
                ) : (
                  'N/A'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'orders': return renderOrders();
      case 'profile': return <AdminProfile />;
      default: return <p>Coming soon...</p>;
    }
  };

  return (
    <div className="admin-dashboard">
      <aside className="sidebar">
        <div className="admin-info">
          <h3>{user.name}</h3>
          <p>{user.email}</p>
        </div>
        <nav>
          {['dashboard', 'orders', 'profile'].map(tab => (
            <button
              key={tab}
              className={activeTab === tab ? 'active' : ''}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </aside>
      <main className="main-content">{renderContent()}</main>
    </div>
  );
};

export default AdminDashboard;
