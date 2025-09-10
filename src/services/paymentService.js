import axios from 'axios';
import { API_URL, isDevelopment } from '../config';

const authHeaders = () => ({
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
});

// =====================
// PAYPAL SERVICES
// =====================
export const PayPalService = {
  async createOrder(orderData) {
    if (isDevelopment) {
      console.log('🧪 Mock PayPal order creation');
      return { id: 'mock-paypal-order-' + Date.now() };
    }

    if (!orderData.items?.length || !orderData.total || !orderData.user) {
      throw new Error('Invalid order data');
    }

    try {
      const { data } = await axios.post(`${API_URL}/payments/paypal/create`, orderData, authHeaders());
      return data;
    } catch (error) {
      handleError(error, 'PayPal order creation failed');
    }
  },

  async captureOrder(orderId) {
    if (isDevelopment) {
      console.log('🧪 Mock PayPal order capture');
      return { status: 'COMPLETED', id: orderId };
    }

    try {
      const { data } = await axios.post(`${API_URL}/payments/paypal/capture/${orderId}`, {}, authHeaders());
      return data;
    } catch (error) {
      handleError(error, 'PayPal capture failed');
    }
  }
};

// =====================
// BANK TRANSFER SERVICES
// =====================
export const BankService = {
  async initiateTransfer(bankData) {
    if (isDevelopment) {
      console.log('🧪 Mock bank transfer');
      return { reference: 'mock-bank-' + Date.now() };
    }

    try {
      const { data } = await axios.post(`${API_URL}/payments/bank/initiate`, bankData, authHeaders());
      return data;
    } catch (error) {
      handleError(error, 'Bank transfer initiation failed');
    }
  },

  async verifyTransfer(reference) {
    if (isDevelopment) {
      console.log('🧪 Mock bank transfer verification');
      return { status: 'success', orderId: 'mock-order-' + Date.now() };
    }

    try {
      const { data } = await axios.get(`${API_URL}/payments/bank/verify/${reference}`, authHeaders());
      return data;
    } catch (error) {
      handleError(error, 'Bank transfer verification failed');
    }
  }
};

// =====================
// MOBILE MONEY SERVICES
// =====================
export const MoMoService = {
  async initiatePayment(momoData) {
    if (isDevelopment) {
      console.log('🧪 Mock MoMo payment');
      return { reference: 'mock-momo-' + Date.now() };
    }

    try {
      const { data } = await axios.post(`${API_URL}/payments/momo/initiate`, momoData, authHeaders());
      return data;
    } catch (error) {
      handleError(error, 'MoMo initiation failed');
    }
  },

  async verifyPayment(reference) {
    if (isDevelopment) {
      console.log('🧪 Mock MoMo verification');
      return { status: 'success', orderId: 'mock-order-' + Date.now() };
    }

    try {
      const { data } = await axios.get(`${API_URL}/payments/momo/verify/${reference}`, authHeaders());
      return data;
    } catch (error) {
      handleError(error, 'MoMo verification failed');
    }
  }
};

// =====================
// COMMON ERROR HANDLER
// =====================
const handleError = (error, defaultMessage) => {
  const message = error.response?.data?.message || error.message || defaultMessage;
  console.error(`❌ ${defaultMessage}:`, message);
  throw new Error(message);
};
