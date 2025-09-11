const axios = require('axios');
const Order = require('../models/OrderSupabase');

// === PAYSTACK CONFIGURATION ===
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_BASE_URL = 'https://api.paystack.co';

// Helper function to generate unique transaction reference
const generateTxRef = () => {
  return `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// === PAYSTACK PAYMENT INITIALIZATION ===
const initializePaystackPayment = async (req, res) => {
  try {
    const { email, amount, items, billingInfo } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!email || !amount || !items || !billingInfo) {
      return res.status(400).json({
        message: 'Missing required fields: email, amount, items, billingInfo'
      });
    }

    // Validate amount (convert to pesewas - Paystack uses pesewas as subunit for GHS)
    const amountInPesewas = Math.round(amount * 100);
    if (amountInPesewas < 100) { // Minimum 1 GHS
      return res.status(400).json({
        message: 'Amount must be at least 1 GHS'
      });
    }

    // Generate unique transaction reference
    const reference = generateTxRef();

    // Create order in database first
    const orderData = {
      user_id: userId,
      total_amount: amount,
      status: 'pending',
      payment_status: 'pending',
      payment_method: 'paystack',
      payment_reference: reference,
      tracking_number: `TRK${Date.now()}`,
      // Shipping address from billing info
      shipping_name: `${billingInfo.firstName} ${billingInfo.lastName}`,
      shipping_email: billingInfo.email,
      shipping_phone: billingInfo.phone,
      shipping_street: billingInfo.address,
      shipping_city: billingInfo.city,
      shipping_state: billingInfo.state,
      shipping_postal_code: billingInfo.postalCode || '100001',
      shipping_country: billingInfo.country || 'Ghana'
    };

    const order = await Order.create(orderData, items);

    // Prepare Paystack initialization data
    const paystackData = {
      email: email,
      amount: amountInPesewas,
      reference: reference,
      currency: 'GHS',
      callback_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/payment/callback`,
      metadata: {
        order_id: order.id,
        user_id: userId,
        customer_name: `${billingInfo.firstName} ${billingInfo.lastName}`,
        phone: billingInfo.phone,
        cancel_action: `${process.env.CLIENT_URL || 'http://localhost:3000'}/cart`
      }
    };

    console.log('🔄 Initializing Paystack payment:', {
      reference,
      email,
      amount: amountInPesewas,
      orderId: order.id
    });

    // Initialize transaction with Paystack
    const response = await axios.post(
      `${PAYSTACK_BASE_URL}/transaction/initialize`,
      paystackData,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.status) {
      // Simple update without nested objects
      console.log('✅ Paystack payment initialized:', {
        reference,
        access_code: response.data.data.access_code
      });

      res.status(200).json({
        success: true,
        orderId: order.id,
        reference: reference,
        access_code: response.data.data.access_code,
        authorization_url: response.data.data.authorization_url,
        message: 'Payment initialized successfully'
      });
    } else {
      throw new Error(response.data.message || 'Failed to initialize payment');
    }

  } catch (error) {
    console.error('❌ Paystack initialization error:', error.response?.data || error.message);
    
    res.status(500).json({
      success: false,
      message: error.response?.data?.message || error.message || 'Payment initialization failed'
    });
  }
};

// === PAYSTACK PAYMENT VERIFICATION ===
const verifyPaystackPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    if (!reference) {
      return res.status(400).json({
        success: false,
        message: 'Payment reference is required'
      });
    }

    console.log('🔍 Verifying Paystack payment:', reference);

    // Verify transaction with Paystack
    const response = await axios.get(
      `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`
        }
      }
    );

    if (!response.data.status) {
      return res.status(400).json({
        success: false,
        message: response.data.message || 'Payment verification failed'
      });
    }

    const paymentData = response.data.data;
    console.log('📥 Paystack verification response:', {
      reference: paymentData.reference,
      status: paymentData.status,
      amount: paymentData.amount,
      paid_at: paymentData.paid_at
    });

    // Find order by reference
    const order = await Order.findByReference(reference);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Verify amount matches
    const orderAmountInPesewas = Math.round(order.total_amount * 100);
    if (paymentData.amount !== orderAmountInPesewas) {
      console.error('⚠️ Amount mismatch:', {
        expected: orderAmountInPesewas,
        received: paymentData.amount
      });
      
      return res.status(400).json({
        success: false,
        message: 'Payment amount verification failed'
      });
    }

    // Update order based on payment status
    const updateData = {};

    if (paymentData.status === 'success') {
      updateData.payment_status = 'completed';
      updateData.status = 'processing';
      
      console.log('✅ Payment successful for order:', order.id);
    } else {
      updateData.payment_status = 'failed';
      updateData.status = 'cancelled';
      console.log('❌ Payment failed for order:', order.id);
    }

    const updatedOrder = await Order.updateById(order.id, updateData);

    res.status(200).json({
      success: true,
      order: updatedOrder,
      payment: {
        status: paymentData.status,
        reference: paymentData.reference,
        amount: paymentData.amount / 100, // Convert back to GHS
        paid_at: paymentData.paid_at,
        channel: paymentData.channel
      },
      message: paymentData.status === 'success' 
        ? 'Payment verified successfully' 
        : 'Payment verification completed'
    });

  } catch (error) {
    console.error('❌ Paystack verification error:', error.response?.data || error.message);
    
    res.status(500).json({
      success: false,
      message: error.response?.data?.message || error.message || 'Payment verification failed'
    });
  }
};

// === PAYMENT CALLBACK HANDLER ===
const handlePaymentCallback = async (req, res) => {
  try {
    const { reference } = req.query;

    if (!reference) {
      return res.redirect(`${process.env.CLIENT_URL}/payment/failed?error=missing_reference`);
    }

    // Verify the payment
    const verificationResponse = await axios.get(
      `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`
        }
      }
    );

    const paymentData = verificationResponse.data.data;
    
    if (verificationResponse.data.status && paymentData.status === 'success') {
      // Redirect to success page
      res.redirect(`${process.env.CLIENT_URL}/payment/success?reference=${reference}`);
    } else {
      // Redirect to failed page
      res.redirect(`${process.env.CLIENT_URL}/payment/failed?reference=${reference}`);
    }

  } catch (error) {
    console.error('❌ Payment callback error:', error.message);
    res.redirect(`${process.env.CLIENT_URL}/payment/failed?error=callback_error`);
  }
};

// === GET ORDER BY REFERENCE ===
const getOrderByReference = async (req, res) => {
  try {
    const { reference } = req.params;
    
    const order = await Order.findByReference(reference);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error('❌ Get order error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve order'
    });
  }
};

module.exports = {
  initializePaystackPayment,
  verifyPaystackPayment,
  handlePaymentCallback,
  getOrderByReference
};
