import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import productReducer from './slices/productSlice';
import sellerReducer from './slices/sellerSlice';
import orderReducer from './slices/orderSlice';

console.log('Initializing Redux store...');

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    product: productReducer,
    seller: sellerReducer,
    order: orderReducer,
  },
});

console.log('Redux store initialized successfully'); 