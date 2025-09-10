import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { FaCamera } from 'react-icons/fa';
import VisualTryOn from '../VisualTryOn/VisualTryOn';
import './FloatingTryOn.css';

const FloatingTryOn = () => {
  const [showTryOn, setShowTryOn] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  // const user = useSelector((state) => state.auth.user); // Commented out - not currently used

  // Sample product for demo (in real app, this could be selected from recent products)
  const sampleProduct = {
    _id: 'demo-product',
    id: 'demo-product',
    name: 'Elegant Evening Dress',
    image: '/images/1_women.avif',
    price: 89.99,
    category: 'women',
    description: 'A beautiful evening dress perfect for special occasions.',
    colors: ['Black', 'Navy', 'Red', 'Emerald']
  };

  const handleTryOnClick = () => {
    // For now, allow all users to access try-on (can be restricted later)
    setShowTryOn(true);
  };

  const handleAddToCart = (tryOnData) => {
    console.log('Adding to cart from floating try-on:', tryOnData);
    setShowTryOn(false);
  };

  return (
    <>
      <div className={`floating-tryon ${isExpanded ? 'expanded' : ''}`}>
        <button 
          className="floating-tryon-btn"
          onClick={handleTryOnClick}
          onMouseEnter={() => setIsExpanded(true)}
          onMouseLeave={() => setIsExpanded(false)}
        >
          <FaCamera />
          {isExpanded && <span className="tooltip-text">Virtual Try-On</span>}
        </button>
      </div>

      {/* Visual Try-On Modal */}
      <VisualTryOn
        product={sampleProduct}
        isOpen={showTryOn}
        onClose={() => setShowTryOn(false)}
        onAddToCart={handleAddToCart}
      />
    </>
  );
};

export default FloatingTryOn; 