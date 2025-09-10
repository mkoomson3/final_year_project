// API Configuration
export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Environment Configuration
export const isDevelopment = process.env.NODE_ENV === 'development';

// PayPal Configuration
export const PAYPAL_CLIENT_ID = process.env.REACT_APP_PAYPAL_CLIENT_ID && 
  process.env.REACT_APP_PAYPAL_CLIENT_ID !== 'your_paypal_client_id_here' 
  ? process.env.REACT_APP_PAYPAL_CLIENT_ID 
  : null;

// Other Configuration Constants
export const DEFAULT_CURRENCY = 'USD';
export const DEFAULT_LANGUAGE = 'en';