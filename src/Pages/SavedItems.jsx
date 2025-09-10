import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { moveToCart, removeFromSaved } from '../store/slices/cartSlice';
import { FaHeart, FaShoppingCart, FaTrash } from 'react-icons/fa';
import './SavedItems.css';

const SavedItems = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const savedItems = useSelector((state) => state.cart.savedItems);

  const handleMoveToCart = (item) => {
    dispatch(moveToCart(item));
  };

  const handleRemove = (itemId) => {
    dispatch(removeFromSaved(itemId));
  };

  const handleContinueShopping = () => {
    navigate('/');
  };

  return (
    <div className="saved-items-container">
      <div className="saved-items-header">
        <h1>Saved Items</h1>
        <p className="saved-items-count">
          {savedItems.length} {savedItems.length === 1 ? 'item' : 'items'} saved for later
        </p>
      </div>

      {savedItems.length === 0 ? (
        <div className="empty-saved-items">
          <FaHeart className="empty-icon" />
          <h2>Your saved items list is empty</h2>
          <p>Items you save for later will appear here</p>
          <button className="continue-shopping-btn" onClick={handleContinueShopping}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="saved-items-grid">
          {savedItems.map((item) => (
            <div key={item.id} className="saved-item-card">
              <div className="item-image">
                <img src={item.image} alt={item.name} />
              </div>
              <div className="item-details">
                <h3>{item.name}</h3>
                <p className="item-price">${item.price.toFixed(2)}</p>
                <div className="item-actions">
                  <button
                    className="move-to-cart-btn"
                    onClick={() => handleMoveToCart(item)}
                  >
                    <FaShoppingCart /> Move to Cart
                  </button>
                  <button
                    className="remove-btn"
                    onClick={() => handleRemove(item.id)}
                  >
                    <FaTrash /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedItems; 