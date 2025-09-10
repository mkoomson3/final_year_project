import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import { FaHeart, FaShare, FaShoppingCart, FaCamera } from 'react-icons/fa';
import VisualTryOn from '../Components/VisualTryOn/VisualTryOn';
import './ItemDetails.css';

const ItemDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { item } = location.state || {};
  const [quantity, setQuantity] = useState(1);
  const [showNotification, setShowNotification] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [isWishlist, setIsWishlist] = useState(false);
  const [showTryOn, setShowTryOn] = useState(false);

  if (!item) {
    return <div className="item-not-found">Item not found</div>;
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    if (!selectedColor) {
      alert('Please select a color');
      return;
    }

    // Add to cart using Redux
    dispatch(addToCart({ 
      ...item, 
      quantity,
      selectedSize,
      selectedColor
    }));
    
    // Show notification
    setShowNotification(true);
    
    // Hide notification after 2 seconds
    setTimeout(() => {
      setShowNotification(false);
      // Navigate to cart page
      navigate('/cart');
    }, 2000);
  };

  const handleTryOnAddToCart = (tryOnData) => {
    // Add to cart from try-on modal
    dispatch(addToCart(tryOnData));
    
    // Show notification
    setShowNotification(true);
    
    // Hide notification after 2 seconds
    setTimeout(() => {
      setShowNotification(false);
      // Navigate to cart page
      navigate('/cart');
    }, 2000);
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0) {
      setQuantity(value);
    }
  };

  const handleWishlist = () => {
    setIsWishlist(!isWishlist);
    // Add wishlist functionality here
  };

  const handleShare = () => {
    // Add share functionality here
    if (navigator.share) {
      navigator.share({
        title: item.name,
        text: `Check out this ${item.name} on our store!`,
        url: window.location.href,
      });
    }
  };

  const handleTryOnClick = () => {
    setShowTryOn(true);
  };

  return (
    <div className="item-details-container">
      {showNotification && (
        <div className="cart-notification">
          Added {quantity} {quantity === 1 ? 'item' : 'items'} to cart!
        </div>
      )}
      <div className="item-details">
        <div className="item-image">
          <img src={item.image} alt={item.name} />
          <div className="image-actions">
            <button 
              className={`action-btn wishlist ${isWishlist ? 'active' : ''}`}
              onClick={handleWishlist}
            >
              <FaHeart />
            </button>
            <button className="action-btn share" onClick={handleShare}>
              <FaShare />
            </button>
            <button 
              className="action-btn try-on"
              onClick={handleTryOnClick}
              title="Virtual Try-On"
            >
              <FaCamera />
            </button>
          </div>
        </div>
        <div className="item-info">
          <h1>{item.name}</h1>
          <p className="item-price">${item.price}</p>
          <p className="item-description">{item.description}</p>
          
          <div className="try-on-prompt">
            <button 
              className="try-on-btn"
              onClick={handleTryOnClick}
            >
              <FaCamera /> Try This Dress On Virtually
            </button>
            <p className="try-on-description">
              See how this dress looks on you with our AI-powered virtual try-on!
            </p>
          </div>
          
          <div className="size-selector">
            <h3>Select Size</h3>
            <div className="size-options">
              {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                <button
                  key={size}
                  className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="color-selector">
            <h3>Select Color</h3>
            <div className="color-options">
              {['Black', 'White', 'Red', 'Blue', 'Green'].map((color) => (
                <button
                  key={color}
                  className={`color-btn ${selectedColor === color ? 'selected' : ''}`}
                  onClick={() => setSelectedColor(color)}
                  style={{ backgroundColor: color.toLowerCase() }}
                >
                  {selectedColor === color && <span className="check">✓</span>}
                </button>
              ))}
            </div>
          </div>
          
          <div className="quantity-selector">
            <h3>Quantity</h3>
            <div className="quantity-controls">
              <button 
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                className="quantity-btn"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={handleQuantityChange}
                className="quantity-input"
              />
              <button 
                onClick={() => setQuantity(prev => prev + 1)}
                className="quantity-btn"
              >
                +
              </button>
            </div>
          </div>

          <button className="add-to-cart-btn" onClick={handleAddToCart}>
            <FaShoppingCart /> Add to Cart
          </button>

          <div className="product-meta">
            <div className="meta-item">
              <h4>Availability</h4>
              <p>In Stock</p>
            </div>
            <div className="meta-item">
              <h4>Shipping</h4>
              <p>Free Shipping</p>
            </div>
            <div className="meta-item">
              <h4>Return Policy</h4>
              <p>30 Days Return</p>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Try-On Modal */}
      {showTryOn && (
        <VisualTryOn
          product={item}
          isOpen={showTryOn}
          onClose={() => setShowTryOn(false)}
          onAddToCart={handleTryOnAddToCart}
        />
      )}
    </div>
  );
};

export default ItemDetails; 