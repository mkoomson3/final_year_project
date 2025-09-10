import React from 'react';
import './Offices.css';

const Offices = () => {
  return (
    <div className="offices-container">
      <section className="offices-hero">
        <h1>Our Offices</h1>
        <p>Visit us at our locations around the world</p>
      </section>

      <section className="offices-grid">
        <div className="office-card">
          <div className="office-image">
            <img 
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop" 
              alt="New York Office - Fashion Store" 
            />
          </div>
          <div className="office-info">
            <h2>New York</h2>
            <p className="address">
              123 Fashion Street<br />
              Manhattan, NY 10001<br />
              United States
            </p>
            <div className="contact-info">
              <p>📞 +1 (555) 123-4567</p>
              <p>✉️ nyc@fashionstore.com</p>
            </div>
            <div className="hours">
              <h3>Business Hours</h3>
              <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
              <p>Saturday: 10:00 AM - 4:00 PM</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
        </div>

        <div className="office-card">
          <div className="office-image">
            <img 
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=300&fit=crop" 
              alt="London Office - Fashion Boutique" 
            />
          </div>
          <div className="office-info">
            <h2>London</h2>
            <p className="address">
              45 Style Avenue<br />
              Mayfair, London W1K 2NE<br />
              United Kingdom
            </p>
            <div className="contact-info">
              <p>📞 +44 20 1234 5678</p>
              <p>✉️ london@fashionstore.com</p>
            </div>
            <div className="hours">
              <h3>Business Hours</h3>
              <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
              <p>Saturday: 10:00 AM - 4:00 PM</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
        </div>

        <div className="office-card">
          <div className="office-image">
            <img 
              src="https://images.unsplash.com/photo-1503919545889-8ef5e9e6d6c8?w=400&h=300&fit=crop" 
              alt="Tokyo Office - Kids Fashion Store" 
            />
          </div>
          <div className="office-info">
            <h2>Tokyo</h2>
            <p className="address">
              789 Fashion District<br />
              Shibuya, Tokyo 150-0043<br />
              Japan
            </p>
            <div className="contact-info">
              <p>📞 +81 3 1234 5678</p>
              <p>✉️ tokyo@fashionstore.com</p>
            </div>
            <div className="hours">
              <h3>Business Hours</h3>
              <p>Monday - Friday: 10:00 AM - 7:00 PM</p>
              <p>Saturday: 10:00 AM - 5:00 PM</p>
              <p>Sunday: Closed</p>
            </div>
          </div>
        </div>
      </section>

      <section className="map-section">
        <h2>Find Us</h2>
        <div className="map-container">
          {/* Add your map component or iframe here */}
          <div className="map-placeholder">
            <p>Interactive Map Coming Soon</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Offices; 