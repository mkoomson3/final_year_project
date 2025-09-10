import React from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingBag } from 'react-icons/fa';
import './Navbar.css';

const Logo = () => {
  return (
    <div className="nav-logo">
      <FaShoppingBag className="logo-icon" />
      <Link to="/" className="logo-text">Dress Store</Link>
    </div>
  );
};

export default Logo; 