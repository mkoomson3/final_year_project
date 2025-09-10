// src/components/StyleConsultant/StyleConsultant.jsx

import React, { useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import styleConsultationService from '../../services/styleConsultationService';
import './StyleConsultant.css';
import { FiMessageCircle, FiX, FiShoppingCart, FiEye } from 'react-icons/fi';

const StyleConsultant = () => {
  const [input, setInput] = useState('');
  const [chat, setChat] = useState([
    { role: 'ai', text: '👋 Hi! I’m your virtual style consultant. Ask me what to wear for any occasion!', images: [], products: [] }
  ]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [notification, setNotification] = useState('');
  const chatEndRef = useRef(null);
  const dispatch = useDispatch();

  // Scroll to bottom when chat updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat, loading]);

  // Send message to AI
  const handleSend = async () => {
    const userMessage = input.trim();
    if (!userMessage) return;

    setInput('');
    setChat(prev => [...prev, { role: 'user', text: userMessage, images: [] }]);
    setLoading(true);

    try {
      const { response, images, products } = await styleConsultationService.getStyleRecommendation(userMessage);
      setChat(prev => [
        ...prev,
        { role: 'ai', text: response, images: images || [], products: products || [] }
      ]);
    } catch (error) {
      console.error('❌ AI request failed:', error.message);
      setChat(prev => [
        ...prev,
        { role: 'ai', text: '⚠️ Sorry, I couldn’t respond. Please try again later.', images: [], products: [] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Listen for openStyleConsultant event
  useEffect(() => {
    const handleOpen = () => {
      setOpen(true);
    };
    window.addEventListener('openStyleConsultant', handleOpen);
    return () => window.removeEventListener('openStyleConsultant', handleOpen);
  }, []);

  // Handle Enter key to send
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Add product to cart
  const handleAddToCart = (product) => {
    try {
      dispatch(addToCart({ 
        product: {
          ...product,
          _id: product.id,
          selectedSize: 'M', // Default size
          selectedColor: 'Default'
        }, 
        quantity: 1 
      }));
      
      setNotification(`${product.name} added to cart!`);
      setTimeout(() => setNotification(''), 3000);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setNotification('Failed to add to cart');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  // View product details (you can implement navigation to product page)
  const handleViewProduct = (product) => {
    // For now, just show notification - you can add navigation later
    setNotification(`Viewing ${product.name}`);
    setTimeout(() => setNotification(''), 2000);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        className="style-consultant-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Open style chat"
      >
        <FiMessageCircle />
        Chat
      </button>

      {/* Chat Window */}
      {open && (
        <div className="style-consultant-window">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-title">
              <FiMessageCircle /> Virtual Style Consultant
            </div>
            <button className="close-button" onClick={() => setOpen(false)} aria-label="Close chat">
              <FiX />
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {chat.map((msg, index) => (
              <div key={index} className={`message ${msg.role}`}>
                <div className="message-content">{msg.text}</div>

                {/* Show AI-recommended images */}
                {msg.images && msg.images.length > 0 && (
                  <div className="ai-image-recommendations">
                    {msg.images.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt="Recommended Dress"
                        className="recommended-dress-img"
                      />
                    ))}
                  </div>
                )}

                {/* Show product recommendations with cart functionality */}
                {msg.products && msg.products.length > 0 && (
                  <div className="product-recommendations">
                    <h4>🛍️ Shop These Recommendations</h4>
                    <div className="products-grid">
                      {msg.products.map((product, i) => (
                        <div key={`${product.id}-${i}`} className="product-card">
                          <img 
                            src={product.aiRecommendedImage || product.image} 
                            alt={product.name}
                            onError={(e) => {
                              e.target.src = product.image; // Fallback to original product image
                            }}
                          />
                          <h5>{product.name}</h5>
                          <div className="product-price">${product.price}</div>
                          <div className="product-actions">
                            <button 
                              className="action-btn view-btn"
                              onClick={() => handleViewProduct(product)}
                              title="View Details"
                            >
                              <FiEye />
                            </button>
                            <button 
                              className="action-btn cart-btn"
                              onClick={() => handleAddToCart(product)}
                              title="Add to Cart"
                            >
                              <FiShoppingCart />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing loader */}
            {loading && (
              <div className="message ai">
                <div className="message-content typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Notification */}
          {notification && (
            <div className="cart-notification">
              {notification}
            </div>
          )}

          {/* Input */}
          <div className="chat-input">
            <div className="input-container">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me about fashion or dress ideas..."
                disabled={loading}
                aria-label="Chat input"
              />
              <button
                className="send-button"
                onClick={handleSend}
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StyleConsultant;
