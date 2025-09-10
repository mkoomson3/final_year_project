import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './LandingPage.css';

const LandingPage = () => {
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.user);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleCollectionClick = (category) => {
        if (!user) {
            navigate('/login');
        } else if (user.role === 'buyer') {
            navigate(`/category/${category}`);
        }
    };

    return (
        <div className="landing-page">
            <div className="hero-section">
                <div className="hero-content">
                    <div className={`hero-text ${isVisible ? 'animate-in' : ''}`}>
                        <h1>Welcome to <span className="brand-highlight">Dress Store</span></h1>
                        <p>Discover the latest trends in fashion with our curated collection</p>
                        <div className="features-list">
                            <div className="feature-item">
                                <span className="feature-icon">✨</span>
                                <span>Premium Quality</span>
                            </div>
                            <div className="feature-item">
                                <span className="feature-icon">🚚</span>
                                <span>Free Shipping</span>
                            </div>
                            <div className="feature-item">
                                <span className="feature-icon">👗</span>
                                <span>Virtual Try-On</span>
                            </div>
                        </div>
                        {!user && (
                            <div className="cta-buttons">
                                <Link to="/login" className="login-btn">
                                    <span>Login</span>
                                    <div className="btn-shine"></div>
                                </Link>
                                <Link to="/register" className="register-btn">
                                    <span>Sign Up</span>
                                    <div className="btn-shine"></div>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
                <div className="hero-decoration">
                    <div className="floating-shape shape-1"></div>
                    <div className="floating-shape shape-2"></div>
                    <div className="floating-shape shape-3"></div>
                </div>
            </div>
            
            <div className="featured-section">
                <div className="section-header">
                    <h2>Featured Collections</h2>
                    <p className="section-subtitle">Explore our handpicked selections for every style</p>
                </div>
                <div className="featured-grid">
                    <div className="featured-item" onClick={() => handleCollectionClick('men')}>
                        <div className="item-image">
                            <img src="https://i.imgur.com/TyMO8eC.jpeg" alt="Men's Collection" />
                            <div className="image-overlay"></div>
                        </div>
                        <div className="item-content">
                            <div className="item-badge">New Arrivals</div>
                            <h3>Men's Collection</h3>
                            <p className="item-description">Sophisticated styles for the modern gentleman</p>
                            <button className="explore-btn">
                                <span>{user ? 'Explore Collection' : 'Login to Explore'}</span>
                                <svg className="btn-arrow" viewBox="0 0 24 24" fill="none">
                                    <path d="M5 12h14m-7-7l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="featured-item" onClick={() => handleCollectionClick('women')}>
                        <div className="item-image">
                            <img src="https://i.imgur.com/tYf0dEn.jpeg" alt="Women's Collection" />
                            <div className="image-overlay"></div>
                        </div>
                        <div className="item-content">
                            <div className="item-badge trending">Trending</div>
                            <h3>Women's Collection</h3>
                            <p className="item-description">Elegant designs for every occasion</p>
                            <button className="explore-btn">
                                <span>{user ? 'Explore Collection' : 'Login to Explore'}</span>
                                <svg className="btn-arrow" viewBox="0 0 24 24" fill="none">
                                    <path d="M5 12h14m-7-7l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="featured-item special-offer">
                        <div className="item-image">
                            <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8" alt="Special Offers" />
                            <div className="image-overlay"></div>
                        </div>
                        <div className="item-content">
                            <div className="item-badge sale">Limited Time</div>
                            <h3>Special Offers</h3>
                            <p className="item-description">Up to 50% off on selected items</p>
                            <button className="explore-btn sale-btn">
                                <span>Shop Now</span>
                                <svg className="btn-arrow" viewBox="0 0 24 24" fill="none">
                                    <path d="M5 12h14m-7-7l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="stats-section">
                <div className="stats-container">
                    <div className="stat-item">
                        <div className="stat-number">10K+</div>
                        <div className="stat-label">Happy Customers</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-number">500+</div>
                        <div className="stat-label">Fashion Items</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-number">50+</div>
                        <div className="stat-label">Brands</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-number">24/7</div>
                        <div className="stat-label">Support</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage; 