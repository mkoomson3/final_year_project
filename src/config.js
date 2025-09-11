// API Configuration
export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Environment Configuration
export const isDevelopment = process.env.NODE_ENV === 'development';

// Paystack Configuration
export const PAYSTACK_PUBLIC_KEY = process.env.REACT_APP_PAYSTACK_PUBLIC_KEY && 
  process.env.REACT_APP_PAYSTACK_PUBLIC_KEY !== 'your_paystack_public_key_here' 
  ? process.env.REACT_APP_PAYSTACK_PUBLIC_KEY 
  : 'pk_test_b2c3ae1064ed15226bdf5260ea65e70080e2f1a2';

// Other Configuration Constants
export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_LANGUAGE = 'en';