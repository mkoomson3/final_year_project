import React from 'react';
import './Company.css';

const Company = () => {
  return (
    <div className="company-container">
      <div className="company-hero">
        <h1>Our Company</h1>
        <p>Building the future of fashion retail</p>
      </div>
      
      <div className="company-story">
        <h2>Our Story</h2>
        <p>Founded in 2020, we've been at the forefront of fashion innovation, bringing the latest trends to our customers worldwide. Our journey began with a simple mission: to make high-quality fashion accessible to everyone.</p>
      </div>

      <div className="company-values">
        <h2>Our Values</h2>
        <div className="values-grid">
          <div className="value-card">
            <h3>Quality</h3>
            <p>We never compromise on the quality of our products</p>
          </div>
          <div className="value-card">
            <h3>Sustainability</h3>
            <p>Committed to eco-friendly practices and materials</p>
          </div>
          <div className="value-card">
            <h3>Innovation</h3>
            <p>Constantly evolving to meet customer needs</p>
          </div>
        </div>
      </div>

      <div className="company-stats">
        <h2>Our Impact</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>1M+</h3>
            <p>Happy Customers</p>
          </div>
          <div className="stat-card">
            <h3>50+</h3>
            <p>Countries Served</p>
          </div>
          <div className="stat-card">
            <h3>1000+</h3>
            <p>Products</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Company; 