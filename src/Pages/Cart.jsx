import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { FaTrash, FaShoppingCart, FaHeart } from 'react-icons/fa';
import {
  removeFromCart,
  updateQuantity,
  saveForLater,
  moveToCart
} from '../store/slices/cartSlice';
import './Cart.css';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, savedItems, total } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const handleQuantityChange = (id, quantity) => {
    if (quantity > 0) {
      dispatch(updateQuantity({ productId: id, quantity }));
    }
  };

  const handleSaveForLater = (id) => {
    dispatch(saveForLater(id));
  };

  const handleMoveToCart = (id) => {
    dispatch(moveToCart(id));
  };

  const handleRemoveFromCart = (id) => {
    dispatch(removeFromCart(id));
  };

  const handleContinueShopping = () => {
    if (!user) {
      navigate('/login');
    } else if (user.role === 'buyer') {
      navigate('/shop');
    } else {
      navigate('/');
    }
  };

  if (items.length === 0 && savedItems.length === 0) {
    return (
      <div className="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Add some items to your cart to see them here.</p>
        <button onClick={handleContinueShopping} className="continue-shopping">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-content">
        <div className="cart-main">
          {items.length > 0 && (
            <div className="cart-items">
              <h2>Shopping Cart ({items.length} items)</h2>
              {items.map((item) => (
                <div key={item._id} className="cart-item">
                  <div className="item-image">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="item-details">
                    <h3>{item.name}</h3>
                    <p className="item-price">₵{item.price}</p>
                    <div className="quantity-controls">
                      <button
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span className="quantity">{item.quantity}</span>
                      <button
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="item-actions">
                    <button
                      className="save-later-btn"
                      onClick={() => handleSaveForLater(item._id)}
                    >
                      <span><FaHeart /></span> Save for Later
                    </button>
                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveFromCart(item._id)}
                    >
                      <span><FaTrash /></span> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {savedItems.length > 0 && (
            <div className="saved-items">
              <h2>Saved for Later ({savedItems.length} items)</h2>
              {savedItems.map((item) => (
                <div key={item._id} className="cart-item">
                  <div className="item-image">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="item-details">
                    <h3>{item.name}</h3>
                    <p className="item-price">₵{item.price}</p>
                  </div>
                  <div className="item-actions">
                    <button
                      className="move-to-cart-btn"
                      onClick={() => handleMoveToCart(item._id)}
                    >
                      <span><FaShoppingCart /></span> Move to Cart
                    </button>
                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveFromCart(item._id)}
                    >
                      <span><FaTrash /></span> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-item">
              <span>Subtotal ({items.length} items)</span>
              <span>₵{total.toFixed(2)}</span>
            </div>
            <div className="summary-item">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="summary-item total">
              <span>Total</span>
              <span>₵{total.toFixed(2)}</span>
            </div>
            <Link 
              to="/checkout" 
              className="checkout-btn"
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  navigate('/login');
                }
              }}
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
