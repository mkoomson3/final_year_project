import React from 'react';
import './Footer.css';
import { Link } from 'react-router-dom';
import instagram_icon from '../Assets/insta.png';
import pintester_icon from '../Assets/pintester_icon.jpg';
import whatsapp_icon from '../Assets/whatsapp_icon.webp';

const Footer = () => {
  return (
    <div className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Company</h3>
          <ul>
            <li><Link to="/company">About Us</Link></li>
            <li><Link to="/about">Our Story</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h3>Customer Service</h3>
          <ul>
            <li><Link to="/help-center">Help Center</Link></li>
            <li><Link to="/help-center#shipping">Shipping Info</Link></li>
            <li><Link to="/help-center#returns">Returns</Link></li>
            <li><Link to="/help-center#faq">FAQs</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h3>Connect With Us</h3>
          <div className="social-links">
            <a href="https://wa.me/" target="_blank" rel="noopener noreferrer">
              <img src={whatsapp_icon} alt="WhatsApp" className="social-icon" /> WhatsApp
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer">
              <img src={pintester_icon} alt="Pinterest" className="social-icon" /> Pinterest
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <img src={instagram_icon} alt="Instagram" className="social-icon" /> Instagram
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2024 Shop Here. All rights reserved. BY MICHAEL AND PERDITA</p>
      </div>
    </div>
  );
};

export default Footer;
