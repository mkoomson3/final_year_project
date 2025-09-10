import React, { useEffect } from 'react';
import './HelpCenter.css';

const HelpCenter = () => {
  useEffect(() => {
    // Handle anchor links when the page loads
    const hash = window.location.hash;
    if (hash) {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  return (
    <div className="help-center-container">
      <div className="help-center-hero">
        <h1>Help Center</h1>
        <p>Find answers to your questions and get the support you need</p>
      </div>

      <div className="help-sections">
        <section id="faq" className="help-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h3>How do I track my order?</h3>
              <p>You can track your order by logging into your account and visiting the "My Orders" section. You'll receive tracking information once your order ships.</p>
            </div>
            <div className="faq-item">
              <h3>What is your return policy?</h3>
              <p>We offer a 30-day return policy for all items. Items must be unworn and in original packaging with tags attached.</p>
            </div>
            <div className="faq-item">
              <h3>Do you ship internationally?</h3>
              <p>Yes, we ship to most countries worldwide. Shipping costs and delivery times vary by location.</p>
            </div>
            <div className="faq-item">
              <h3>How can I change my order?</h3>
              <p>You can modify your order within 1 hour of placing it. Please contact our customer service team for assistance.</p>
            </div>
            <div className="faq-item">
              <h3>What payment methods do you accept?</h3>
              <p>We accept PayPal, bank transfers, and mobile money payments. All payments are processed securely.</p>
            </div>
            <div className="faq-item">
              <h3>How do I create an account?</h3>
              <p>You can create an account by clicking the "Sign Up" button in the top navigation. It only takes a few minutes!</p>
            </div>
          </div>
        </section>

        <section id="shipping" className="help-section">
          <h2>Shipping Information</h2>
          <div className="shipping-info">
            <div className="shipping-card">
              <h3>Standard Shipping</h3>
              <p><strong>Delivery Time:</strong> 3-5 business days</p>
              <p><strong>Cost:</strong> Free for orders over $50</p>
              <p><strong>Tracking:</strong> Included with all orders</p>
            </div>
            <div className="shipping-card">
              <h3>Express Shipping</h3>
              <p><strong>Delivery Time:</strong> 1-2 business days</p>
              <p><strong>Cost:</strong> $15.99</p>
              <p><strong>Tracking:</strong> Real-time updates</p>
            </div>
            <div className="shipping-card">
              <h3>International Shipping</h3>
              <p><strong>Delivery Time:</strong> 7-14 business days</p>
              <p><strong>Cost:</strong> Varies by location</p>
              <p><strong>Customs:</strong> Duties may apply</p>
            </div>
          </div>
        </section>

        <section id="returns" className="help-section">
          <h2>Returns & Exchanges</h2>
          <div className="returns-info">
            <div className="returns-card">
              <h3>Return Policy</h3>
              <ul>
                <li>30-day return window for all items</li>
                <li>Items must be unworn and unwashed</li>
                <li>Original tags must be attached</li>
                <li>Original packaging required</li>
                <li>Free return shipping for defective items</li>
              </ul>
            </div>
            <div className="returns-card">
              <h3>How to Return</h3>
              <ol>
                <li>Log into your account</li>
                <li>Go to "My Orders"</li>
                <li>Select the order you want to return</li>
                <li>Choose items to return</li>
                <li>Print return label</li>
                <li>Ship items back</li>
              </ol>
            </div>
            <div className="returns-card">
              <h3>Refund Process</h3>
              <ul>
                <li>Refunds processed within 5-7 business days</li>
                <li>Original payment method will be credited</li>
                <li>Email confirmation sent when refund is processed</li>
                <li>Contact support if refund doesn't appear</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="help-section">
          <h2>Contact Support</h2>
          <div className="support-options">
            <div className="support-card">
              <i className="fas fa-envelope"></i>
              <h3>Email Support</h3>
              <p>support@fashionstore.com</p>
              <p>Response within 24 hours</p>
            </div>
            <div className="support-card">
              <i className="fas fa-phone"></i>
              <h3>Phone Support</h3>
              <p>+1 (555) 123-4567</p>
              <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
            </div>
            <div className="support-card">
              <i className="fas fa-comments"></i>
              <h3>Live Chat</h3>
              <p>Available 24/7</p>
              <p>Click the chat icon to start</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HelpCenter; 