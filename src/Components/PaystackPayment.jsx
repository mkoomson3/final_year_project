import React, { useState } from 'react';
import PaystackPop from '@paystack/inline-js';
import { API_URL, PAYSTACK_PUBLIC_KEY } from '../config';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';

const PaystackPayment = ({ 
  amount, 
  email, 
  items = [], 
  billingInfo,
  onSuccess,
  onError,
  onClose 
}) => {
  const [loading, setLoading] = useState(false);
  const { user } = useSelector((state) => state.auth);

  const initializePayment = async () => {
    try {
      setLoading(true);

      // Validate required data
      if (!amount || !email || !billingInfo) {
        throw new Error('Missing required payment information');
      }

      // Initialize payment on backend
      const response = await axios.post(
        `${API_URL}/payments/initialize`,
        {
          email,
          amount,
          items,
          billingInfo
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message || 'Payment initialization failed');
      }

      const { access_code, reference, orderId } = response.data;

      // Create Paystack popup
      const popup = new PaystackPop();
      
      // Resume transaction with access code
      popup.resumeTransaction(access_code, {
        onSuccess: async (transaction) => {
          console.log('✅ Payment successful:', transaction);
          
          // Verify payment on backend
          try {
            const verifyResponse = await axios.get(
              `${API_URL}/payments/verify/${reference}`
            );
            
            if (verifyResponse.data.success) {
              toast.success('Payment completed successfully!');
              onSuccess?.(verifyResponse.data);
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (verifyError) {
            console.error('❌ Payment verification error:', verifyError);
            toast.error('Payment verification failed. Please contact support.');
            onError?.(verifyError);
          }
        },
        onCancel: () => {
          console.log('❌ Payment cancelled');
          toast.info('Payment cancelled');
          onClose?.();
        },
        onError: (error) => {
          console.error('❌ Payment error:', error);
          toast.error('Payment failed. Please try again.');
          onError?.(error);
        }
      });

    } catch (error) {
      console.error('❌ Payment initialization error:', error);
      toast.error(error.response?.data?.message || error.message || 'Payment initialization failed');
      onError?.(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = () => {
    if (loading) return;
    initializePayment();
  };

  return (
    <div className="paystack-payment">
      <button
        onClick={handlePayment}
        disabled={loading || !PAYSTACK_PUBLIC_KEY}
        className={`paystack-btn ${loading ? 'loading' : ''}`}
        style={{
          backgroundColor: '#00C853',
          color: 'white',
          border: 'none',
          padding: '12px 24px',
          borderRadius: '6px',
          fontSize: '16px',
          fontWeight: '600',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.7 : 1,
          transition: 'all 0.3s ease'
        }}
      >
        {loading ? 'Processing...' : `Pay GH₵${amount?.toLocaleString() || '0'}`}
      </button>
      
      {!PAYSTACK_PUBLIC_KEY && (
        <p style={{ color: 'red', fontSize: '12px', marginTop: '8px' }}>
          Paystack not configured. Please contact support.
        </p>
      )}
    </div>
  );
};

export default PaystackPayment;
