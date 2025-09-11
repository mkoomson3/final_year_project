import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import { FaHeart, FaShare, FaShoppingCart, FaComments } from 'react-icons/fa';
import TrustSignals from '../Components/TrustSignals';
import VirtualTryOn from '../Components/VirtualTryOn';
import './Product.css';

const Product = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const [item, setItem] = useState(location.state?.item);
  const [quantity, setQuantity] = useState(1);
  const [showNotification, setShowNotification] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [isWishlist, setIsWishlist] = useState(false);
  const [loading, setLoading] = useState(!location.state?.item);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!location.state?.item) {
        try {
          // Fetch from API instead of static JSON
          const res = await fetch(`/api/products/${id}`);
          if (!res.ok) {
            throw new Error('Product not found');
          }
          const product = await res.json();
          setItem(product);
        } catch (error) {
          console.error('Error fetching product:', error);
          navigate('/shop');
        } finally {
          setLoading(false);
        }
      }
    };

    fetchProduct();
  }, [id, location.state, navigate]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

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

    dispatch(addToCart({
      product: {
        _id: item._id || item.id,
        id: item._id || item.id,
        name: item.name,
        image: item.image_url || item.images?.[0] || item.image,
        dressImageUrl: item.image_url || item.images?.[0] || item.image,
        price: item.price,
        category: item.category,
        description: item.description,
        selectedSize,
        selectedColor
      },
      quantity
    }));

    setShowNotification(true);

    setTimeout(() => {
      setShowNotification(false);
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
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: item.name,
        text: `Check out this ${item.name} on our store!`,
        url: window.location.href,
      });
    }
  };

  const openStyleConsultant = () => {
    window.dispatchEvent(new CustomEvent('openStyleConsultant', {
      detail: {
        product: item,
        context: 'product_page'
      }
    }));
  };

  return (
    <div className="product-container">
      {showNotification && (
        <div className="cart-notification">
          Added {quantity} {quantity === 1 ? 'item' : 'items'} to cart!
        </div>
      )}
      <div className="product-details">
        <div className="product-gallery">
          <div className="main-image">
            <img 
              src={item.image_url || item.images?.[0] || item.image || '/images/placeholder.svg'} 
              alt={item.name} 
              onError={(e) => {
                e.target.src = '/images/placeholder.svg';
              }}
            />
          </div>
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
          </div>
        </div>
        <div className="product-info">
          <h1>{item.name}</h1>
          <p className="product-price">GH₵{(item.price / 100).toFixed(2)}</p>
          <p className="product-description">{item.description}</p>
          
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

          <VirtualTryOn product={item} />

          <button className="style-advice-btn" onClick={openStyleConsultant}>
            <FaComments /> Get Style Advice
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
      
      <div className="product-reviews">
        <TrustSignals productId={item._id} />
      </div>
    </div>
  );
};

export default Product;
