import React from 'react';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { useSelector } from 'react-redux';

const PayPalButton = ({ cartItems, total, onSuccess, onError }) => {
  const [{ isPending }] = usePayPalScriptReducer();
  const { user } = useSelector(state => state.auth);

  const createOrder = async (data, actions) => {
    try {
      const response = await fetch('/api/payments/paypal/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({
          items: cartItems,
          total: total
        })
      });

      const orderData = await response.json();
      
      if (!response.ok) {
        throw new Error(orderData.message || 'Failed to create PayPal order');
      }

      return orderData.paypalOrderId;
    } catch (error) {
      console.error('PayPal create order error:', error);
      onError(error);
      throw error;
    }
  };

  const onApprove = async (data, actions) => {
    try {
      const response = await fetch(`/api/payments/paypal/capture/${data.orderID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        }
      });

      const captureData = await response.json();
      
      if (!response.ok) {
        throw new Error(captureData.message || 'Failed to capture PayPal payment');
      }

      onSuccess(captureData);
    } catch (error) {
      console.error('PayPal capture error:', error);
      onError(error);
    }
  };

  if (isPending) {
    return <div className="text-center py-4">Loading PayPal...</div>;
  }

  return (
    <div className="paypal-button-container">
      <PayPalButtons
        style={{
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'paypal'
        }}
        createOrder={createOrder}
        onApprove={onApprove}
        onError={(err) => {
          console.error('PayPal error:', err);
          onError(err);
        }}
        onCancel={() => {
          console.log('PayPal payment cancelled');
        }}
      />
    </div>
  );
};

export default PayPalButton;
