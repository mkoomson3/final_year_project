import React from 'react';
import './SecurityBadges.css';

const SecurityBadges = () => {
  return (
    <div className="security-badges">
      <div className="security-section">
        <h3>Secure Shopping</h3>
        <div className="badges-grid">
          <div className="badge-item">
            <i className="fas fa-lock"></i>
            <span>SSL Encrypted</span>
          </div>
          <div className="badge-item">
            <i className="fas fa-shield-alt"></i>
            <span>Secure Payments</span>
          </div>
          <div className="badge-item">
            <i className="fas fa-user-shield"></i>
            <span>Privacy Protected</span>
          </div>
          <div className="badge-item">
            <i className="fas fa-credit-card"></i>
            <span>Safe Transactions</span>
          </div>
        </div>
      </div>

      <div className="trust-section">
        <h3>Trusted By</h3>
        <div className="trust-badges">
          <div className="trust-badge">
            <img src="/images/ssl-badge.svg" alt="SSL Certificate" />
            <span>SSL Certificate</span>
          </div>
          <div className="trust-badge">
            <img src="/images/pci-badge.svg" alt="PCI Compliant" />
            <span>PCI Compliant</span>
          </div>
          <div className="trust-badge">
            <img src="/images/secure-badge.svg" alt="Secure Shopping" />
            <span>Secure Shopping</span>
          </div>
        </div>
      </div>

      <div className="security-info">
        <p>
          <i className="fas fa-info-circle"></i>
          Your security is our priority. All transactions are encrypted and protected.
        </p>
        <ul>
          <li>256-bit SSL encryption</li>
          <li>Secure payment processing</li>
          <li>Data protection compliance</li>
          <li>Regular security audits</li>
        </ul>
      </div>
    </div>
  );
};

export default SecurityBadges; 