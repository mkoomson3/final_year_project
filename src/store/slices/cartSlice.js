import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  savedItems: [],
  total: 0,
  shippingInfo: null
};

// Load cart state from localStorage if available
const loadState = () => {
  try {
    const serializedState = localStorage.getItem('cartState');
    if (serializedState === null) {
      return initialState;
    }
    return JSON.parse(serializedState);
  } catch (err) {
    console.error('Error loading cart state:', err);
    return initialState;
  }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: loadState(),
  reducers: {
    addToCart: (state, action) => {
      try {
        const { product, quantity = 1 } = action.payload;
        
        // Validate product data
        if (!product) {
          console.error('No product data provided');
          return;
        }

        // Ensure product has required fields
        const productWithId = {
          _id: product._id || product.id || `temp-${Date.now()}`,
          name: product.name || 'Unknown Product',
          image: product.image || '',
          price: product.price || 0,
          category: product.category || 'uncategorized',
          description: product.description || '',
          selectedSize: product.selectedSize || '',
          selectedColor: product.selectedColor || '',
          quantity: quantity
        };

        const existingItem = state.items.find(item => item._id === productWithId._id);

        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          state.items.push(productWithId);
        }

        // Update total
        state.total = state.items.reduce((total, item) => total + (item.price * item.quantity), 0);

        // Save to localStorage
        localStorage.setItem('cartState', JSON.stringify(state));
      } catch (error) {
        console.error('Error adding to cart:', error);
      }
    },
    removeFromCart: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(item => item._id !== productId);
      
      // Update total
      state.total = state.items.reduce((total, item) => total + (item.price * item.quantity), 0);

      // Save to localStorage
      localStorage.setItem('cartState', JSON.stringify(state));
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const item = state.items.find(item => item._id === productId);
      
      if (item) {
        item.quantity = quantity;
        // Update total
        state.total = state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        // Save to localStorage
        localStorage.setItem('cartState', JSON.stringify(state));
      }
    },
    saveForLater: (state, action) => {
      const productId = action.payload;
      const item = state.items.find(item => item._id === productId);
      
      if (item) {
        // Remove from cart
        state.items = state.items.filter(item => item._id !== productId);
        
        // Add to saved items
        state.savedItems.push({
          ...item,
          _id: item._id // Ensure consistent ID usage
        });
        
        // Update total
        state.total = state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        // Save to localStorage
        localStorage.setItem('cartState', JSON.stringify(state));
      }
    },
    moveToCart: (state, action) => {
      const productId = action.payload;
      const item = state.savedItems.find(item => item._id === productId);
      
      if (item) {
        // Remove from saved items
        state.savedItems = state.savedItems.filter(item => item._id !== productId);
        
        // Add to cart
        state.items.push({
          ...item,
          _id: item._id // Ensure consistent ID usage
        });
        
        // Update total
        state.total = state.items.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        // Save to localStorage
        localStorage.setItem('cartState', JSON.stringify(state));
      }
    },
    removeFromSaved: (state, action) => {
      const productId = action.payload;
      state.savedItems = state.savedItems.filter(item => item._id !== productId);
      
      // Save to localStorage
      localStorage.setItem('cartState', JSON.stringify(state));
    },
    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      localStorage.setItem('cartState', JSON.stringify(state));
    },
    setShippingInfo: (state, action) => {
      state.shippingInfo = action.payload;
      localStorage.setItem('cartState', JSON.stringify(state));
    }
  }
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  saveForLater,
  moveToCart,
  removeFromSaved,
  clearCart,
  setShippingInfo
} = cartSlice.actions;

export default cartSlice.reducer; 