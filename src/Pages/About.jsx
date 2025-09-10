import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about-container">
      <section className="about-hero">
        <h1>About Us</h1>
        <p>Learn more about our mission and the team behind our success</p>
      </section>

      <section className="mission-section">
        <div className="mission-content">
          <h2>Our Mission</h2>
          <p>
            We are dedicated to providing high-quality fashion products while maintaining
            sustainable practices and ethical manufacturing standards. Our goal is to make
            fashion accessible to everyone while minimizing our environmental impact.
          </p>
        </div>
      </section>

      <section className="team-section">
        <h2>Our Team</h2>
        <div className="team-grid">
          <div className="team-member">
            <div className="member-image">
              <img 
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=300&fit=crop" 
                alt="John Smith - CEO & Founder" 
              />
            </div>
            <h3>Michael Koomson</h3>
            <p className="position">CEO & Founder</p>
            <p className="bio">
              With over 15 years of experience in the fashion industry, John leads our
              company with vision and passion.
            </p>
          </div>
          <div className="team-member">
            <div className="member-image">
              <img 
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&h=300&fit=crop" 
                alt="Sarah Johnson - Creative Director" 
              />
            </div>
            <h3>Perdita Boateng</h3>
            <p className="position">Creative Director</p>
            <p className="bio">
              Perdita brings creativity and innovation to our product designs and brand
              strategy.
            </p>
          </div>
          <div className="team-member">
            <div className="member-image">
              <img 
                src="https://images.unsplash.com/photo-1503919545889-8ef5e9e6d6c8?w=300&h=300&fit=crop" 
                alt="Michael Chen - Head of Operations" 
              />
            </div>
            <h3>Jacob Koomson</h3>
            <p className="position">Head of Operations</p>
            <p className="bio">
              Jacob ensures smooth operations and maintains our high quality standards.
            </p>
          </div>
        </div>
      </section>

      <section className="achievements-section">
        <h2>Our Achievements</h2>
        <div className="achievements-grid">
          <div className="achievement-card">
            <div className="achievement-icon">🏆</div>
            <h3>Best Fashion Retailer 2023</h3>
            <p>Awarded by Fashion Industry Association</p>
          </div>
          <div className="achievement-card">
            <div className="achievement-icon">🌱</div>
            <h3>Sustainability Award</h3>
            <p>Recognized for eco-friendly practices</p>
          </div>
          <div className="achievement-card">
            <div className="achievement-icon">⭐</div>
            <h3>Customer Satisfaction</h3>
            <p>4.8/5 rating from our customers</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About; 