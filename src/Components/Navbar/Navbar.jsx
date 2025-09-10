import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { FaBars, FaTimes } from 'react-icons/fa';
import Logo from './Logo';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  const renderIcon = (Icon) => {
    return <Icon size={20} />;
  };

  return (
    <nav className="navbar">
      <Logo />

      <button className="menu-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
        {isMenuOpen ? renderIcon(FaTimes) : renderIcon(FaBars)}
      </button>

      <div className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
        {user ? (
          user.role === 'admin' ? (
            <div className="nav-admin">
              <Link to="/admin">Admin Dashboard</Link>
              <button onClick={handleLogout}>Logout</button>
            </div>
          ) : user.role === 'buyer' ? (
            <div className="nav-user">
              <button 
                className="user-menu-toggle"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              >
                <span className="button-content">
                  <span className="text">{user.name}</span>
                </span>
              </button>
              {isUserMenuOpen && (
                <div className="user-menu">
                  <Link to="/profile">Profile</Link>
                  <Link to="/cart">Cart ({cart.items.length})</Link>
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="nav-seller">
              <Link to="/seller/dashboard">Dashboard</Link>
              <Link to="/seller/products">Products</Link>
              <Link to="/seller/orders">Orders</Link>
              <button onClick={handleLogout}>Logout</button>
            </div>
          )
        ) : (
          <div className="nav-guest">
            <Link to="/login">Login</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;