const Order = require('../models/Order');
const paypal = require('@paypal/checkout-server-sdk');
const https = require('https');
const mongoose = require('mongoose');
 const User = require('../models/User');
const { sendPaymentConfirmation, sendOrderConfirmation } = require('../utils/emailService');

// === PAYPAL CONFIGURATION ===
const environment = new paypal.core.SandboxEnvironment(
  process.env.PAYPAL_CLIENT_ID,
  process.env.PAYPAL_CLIENT_SECRET
);
const paypalClient = new paypal.core.PayPalHttpClient(environment);

// === PAYPAL PAYMENT ===
const createPayPalOrder = async (req, res) => {
  try {
    const { items, total } = req.body;

    if (!items || !total) {
      return res.status(400).json({ message: 'Missing items or total amount' });
    }

    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: {
          currency_code: 'USD',
          value: total.toString(),
        },
        items: items.map(item => ({
          name: item.name,
          quantity: item.quantity.toString(),
          unit_amount: {
            currency_code: 'USD',
            value: item.price.toString()
          }
        }))
      }]
    });

    const order = await paypalClient.execute(request);

    // Save to MongoDB (pending until capture)
    const newOrder = new Order({
      user: req.user ? req.user._id : null, // safe fallback
      orderItems: items,
      paymentMethod: 'paypal',
      totalPrice: total,
      paymentStatus: 'pending',
      paymentResult: {
        id: order.result.id,
        status: order.result.status,
        update_time: new Date().toISOString()
      },
      isNew: true
    });

    await newOrder.save();

    res.json({
      orderId: newOrder._id,
      paypalOrderId: order.result.id,
      status: order.result.status,
      details: order.result
    });
  } catch (error) {
    console.error('PayPal create order error:', error);
    res.status(500).json({ message: error.message || 'PayPal order creation failed' });
  }
};

const capturePayPalPayment = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({ message: 'Missing PayPal orderId' });
    }

    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    const capture = await paypalClient.execute(request);

    // Find order in MongoDB by paypalOrderId
    const order = await Order.findOne({ 'paymentResult.id': orderId });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentStatus = 'paid';
    order.paymentResult = {
      id: capture.result.id,
      status: capture.result.status,
      update_time: capture.result.update_time,
      email_address: capture.result.payer.email_address,
    };
    order.isNew = false;

    await order.save();

    // Send buyer emails (non-blocking)
    try {
      const user = order.user ? await User.findById(order.user).select('name email') : (req.user ? { name: req.user.name || 'Customer', email: req.user.email } : null);
      if (user && user.email) {
        await sendPaymentConfirmation(order, user);
        await sendOrderConfirmation(order, user);
      } else {
        console.warn('Skipping email: no user email available');
      }
    } catch (emailErr) {
      console.error('Email send error:', emailErr.message);
    }

    res.json({
      orderId: order._id,
      paypalOrderId: orderId,
      status: 'paid',
      details: capture.result
    });
  } catch (error) {
    console.error('PayPal capture error:', error);
    res.status(500).json({ message: error.message || 'PayPal capture failed' });
  }
};

// === BANK TRANSFER ===
const initiateBankTransfer = async (req, res) => {
  try {
    const { bankName, accountNumber, accountName, amount, items, shippingAddress } = req.body;

    // Enhanced validation
    if (!bankName || !accountNumber || !accountName || !amount || !items) {
      return res.status(400).json({ message: 'Missing required bank transfer details' });
    }

    // Validate Ghana bank names
    const validBanks = [
      'GCB Bank', 'Ecobank Ghana', 'Standard Chartered Bank', 'Barclays Bank',
      'CAL Bank', 'UMB Bank', 'ADB Bank', 'Fidelity Bank', 'Republic Bank',
      'Access Bank', 'GT Bank', 'Zenith Bank', 'Stanbic Bank', 'Prudential Bank',
      'First National Bank', 'Societe Generale Ghana', 'Universal Merchant Bank'
    ];

    if (!validBanks.includes(bankName)) {
      return res.status(400).json({ 
        message: 'Invalid bank name. Please select a valid Ghana bank.',
        validBanks: validBanks
      });
    }

    // Validate account number (basic format check)
    if (!/^[0-9]{10,16}$/.test(accountNumber)) {
      return res.status(400).json({ 
        message: 'Invalid account number format. Must be 10-16 digits.' 
      });
    }

    // Validate account name
    if (accountName.length < 3 || accountName.length > 50) {
      return res.status(400).json({ 
        message: 'Account name must be between 3 and 50 characters.' 
      });
    }

    // Validate amount
    if (amount < 10 || amount > 50000) {
      return res.status(400).json({ 
        message: 'Amount must be between GHS 10 and GHS 50,000' 
      });
    }

    const reference = `BANK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Store company bank details for customer reference
    const companyBankDetails = {
      bankName: 'GCB Bank', // Your company's bank
      accountNumber: '1234567890123456', // Your company's account
      accountName: 'E-Commerce Store Ltd',
      branch: 'Accra Main Branch'
    };

    const order = new Order({
      user: req.user ? req.user._id : null,
      orderItems: items.map(item => ({
        name: item.name || 'Product',
        quantity: item.quantity || 1,
        image: item.image || '/images/default.jpg',
        price: item.price || (amount / (item.quantity || 1)),
        product: item._id || item.id || 'unknown-product'
      })),
      shippingAddress: shippingAddress || {
        fullName: 'Not provided',
        phoneNumber: 'Not provided',
        address: 'Not provided',
        city: 'Not provided', 
        region: 'Not provided',
        additionalInfo: ''
      },
      paymentMethod: 'bank',
      bankTransfer: {
        customerBank: bankName,
        customerAccount: accountNumber,
        customerName: accountName,
        confirmed: false,
        initiatedAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours expiry
      },
      totalPrice: amount,
      paymentResult: {
        id: reference,
        status: 'PENDING',
        update_time: new Date().toISOString()
      },
      paymentStatus: 'pending',
      isNew: true
    });

    await order.save();

    console.log(`🏦 Bank Transfer Initiated:`, {
      reference,
      customerBank: bankName,
      amount,
      customerAccount: accountNumber
    });

    res.json({
      orderId: order._id,
      reference,
      status: 'pending',
      message: 'Bank transfer initiated successfully. Please transfer the amount to our account details below.',
      paymentInstructions: {
        step1: 'Transfer the exact amount to our bank account',
        step2: 'Use the reference number in your transfer description',
        step3: 'Payment will be verified within 2-4 hours',
        expiresIn: '24 hours'
      },
      companyBankDetails,
      customerDetails: { 
        bankName, 
        accountNumber: accountNumber.replace(/(.{4})/g, '$1 '), // Format for display
        accountName, 
        amount,
        reference
      }
    });
  } catch (error) {
    console.error('Bank transfer error:', error);
    res.status(500).json({ message: error.message || 'Bank transfer initiation failed' });
  }
};

const verifyBankTransfer = async (req, res) => {
  try {
    const { reference } = req.params;

    if (!reference) {
      return res.status(400).json({ message: 'Missing bank transfer reference' });
    }

    const order = await Order.findOne({ 'paymentResult.id': reference });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentStatus = 'paid';
    order.bankTransfer.confirmed = true;
    order.paymentResult.status = 'COMPLETED';
    order.isNew = false;

    await order.save();

    // Send buyer emails (non-blocking)
    try {
      const user = order.user ? await User.findById(order.user).select('name email') : (req.user ? { name: req.user.name || 'Customer', email: req.user.email } : null);
      if (user && user.email) {
        await sendPaymentConfirmation(order, user);
        await sendOrderConfirmation(order, user);
      } else {
        console.warn('Skipping email: no user email available');
      }
    } catch (emailErr) {
      console.error('Email send error:', emailErr.message);
    }

    res.json({
      orderId: order._id,
      reference,
      status: 'paid',
      message: 'Bank payment verified successfully'
    });
  } catch (error) {
    console.error('Bank verification error:', error);
    res.status(500).json({ message: error.message || 'Bank transfer verification failed' });
  }
};

// === FLUTTERWAVE MOBILE MONEY SANDBOX ===
const initiateMoMoPayment = async (req, res) => {
  try {
    const { phoneNumber, network, amount, items, shippingAddress } = req.body;
    
    console.log('🔥 MoMo Payment Request Received:', req.body);
    console.log('🔐 User:', req.user ? req.user._id : 'No user');
    console.log('📦 Items structure:', JSON.stringify(items, null, 2));

    // Enhanced validation
    if (!phoneNumber || !network || !amount || !items) {
      console.log('❌ Validation failed - missing fields');
      return res.status(400).json({ message: 'Missing required MoMo details' });
    }

    // Validate phone number format for Ghana
    const phoneRegex = /^(\+233|0)[2-9][0-9]{8}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return res.status(400).json({ 
        message: 'Invalid phone number format. Use Ghana format: +233XXXXXXXXX or 0XXXXXXXXX' 
      });
    }

    // Map networks to Flutterwave provider codes
    const networkMapping = {
      'MTN': 'MTN',
      'Vodafone': 'VOD', // Vodafone Ghana
      'AirtelTigo': 'ATL' // AirtelTigo
    };

    const flutterwaveProvider = networkMapping[network];
    if (!flutterwaveProvider) {
      return res.status(400).json({ 
        message: 'Invalid network. Supported: MTN, Vodafone, AirtelTigo' 
      });
    }

    // Validate amount
    if (amount < 1 || amount > 10000) {
      return res.status(400).json({ 
        message: 'Amount must be between GHS 1 and GHS 10,000' 
      });
    }

    const reference = `MOMO-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Format phone number
    const formattedPhone = phoneNumber.startsWith('+233') 
      ? phoneNumber 
      : phoneNumber.startsWith('0') 
        ? `+233${phoneNumber.slice(1)}`
        : `+233${phoneNumber}`;

    // Create order first
    const order = new Order({
      user: req.user ? req.user._id : null,
      orderItems: items.map(item => {
        console.log('🔍 Processing item:', item);
        const productId = item._id || item.id || item.product || 'unknown-product';
        console.log('🆔 Product ID resolved to:', productId);
        
        return {
          name: item.name || 'Product',
          quantity: item.quantity || 1,
          image: item.image || '/images/default.jpg',
          price: item.price || (amount / (item.quantity || 1)),
          product: productId
        };
      }),
      shippingAddress: shippingAddress || {
        fullName: 'Not provided',
        phoneNumber: 'Not provided',
        address: 'Not provided',
        city: 'Not provided', 
        region: 'Not provided',
        additionalInfo: ''
      },
      paymentMethod: 'momo',
      momoPayment: {
        phone: formattedPhone,
        network,
        confirmed: false,
        initiatedAt: new Date(),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes expiry
      },
      totalPrice: amount,
      paymentResult: {
        id: reference,
        status: 'PENDING',
        update_time: new Date().toISOString()
      },
      paymentStatus: 'pending'
    });

    console.log('💾 Attempting to save order...');
    await order.save();
    console.log('✅ Order saved successfully');

    // Check if Flutterwave key is configured
    console.log('🔑 Checking Flutterwave configuration...');
    if (!process.env.FLUTTERWAVE_SECRET_KEY || process.env.FLUTTERWAVE_SECRET_KEY.includes('your_flutterwave_secret_key_here')) {
      console.log('❌ Flutterwave key not configured');
      throw new Error('Flutterwave secret key not configured. Please add valid FLUTTERWAVE_SECRET_KEY to .env file.');
    }
    console.log('✅ Flutterwave key configured');

    // Flutterwave Mobile Money API call - Correct format
    const flutterwaveData = JSON.stringify({
      tx_ref: reference,
      amount: amount,
      currency: 'GHS',
      email: req.user?.email || 'customer@example.com',
      phone_number: formattedPhone,
      fullname: req.user?.name || 'Customer Name',
      network: flutterwaveProvider
    });

    const options = {
      hostname: 'api.flutterwave.com',
      port: 443,
      path: '/v3/charges?type=mobile_money_ghana',
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    };

    // Make API call to Flutterwave
    const flutterwaveResponse = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        console.log(`Flutterwave API Response Status: ${res.statusCode}`);
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            console.log('Flutterwave Raw Response:', data);
            const parsedData = JSON.parse(data);
            resolve(parsedData);
          } catch (error) {
            console.error('JSON Parse Error:', error);
            reject(new Error(`Invalid JSON response: ${data}`));
          }
        });
      });

      req.on('error', (error) => {
        console.error('HTTPS Request Error:', error);
        reject(error);
      });

      console.log('Sending to Flutterwave:', {
        endpoint: options.hostname + options.path,
        payload: JSON.parse(flutterwaveData)
      });

      req.write(flutterwaveData);
      req.end();
    });

    console.log('Full Flutterwave Response:', flutterwaveResponse);

    if (flutterwaveResponse.status === 'success') {
      // Handle redirect-based flow (common for MoMo in sandbox)
      if (flutterwaveResponse.meta && flutterwaveResponse.meta.authorization) {
        // Update order with transaction reference
        order.paymentResult.flutterwaveReference = reference;
        order.paymentResult.txRef = reference;
        order.momoPayment.reference = reference;
        order.paymentResult.redirectUrl = flutterwaveResponse.meta.authorization.redirect;
        await order.save();

        console.log(`📱 Flutterwave MoMo Payment Initiated (Redirect):`, {
          phone: formattedPhone,
          network,
          amount,
          reference,
          redirectUrl: flutterwaveResponse.meta.authorization.redirect,
          environment: process.env.MOMO_ENVIRONMENT || 'sandbox'
        });

        res.json({
          orderId: order._id,
          reference,
          flutterwaveReference: reference,
          txRef: reference,
          status: 'pending',
          redirectUrl: flutterwaveResponse.meta.authorization.redirect,
          message: `Payment request initiated. ${process.env.MOMO_ENVIRONMENT === 'sandbox' ? '[SANDBOX MODE] ' : ''}Complete payment via the redirect link or check your phone for ${network} Mobile Money prompt.`,
          momoDetails: { 
            phoneNumber: formattedPhone, 
            network, 
            amount,
            provider: flutterwaveProvider,
            expiresIn: '10 minutes',
            environment: process.env.MOMO_ENVIRONMENT || 'sandbox',
            instructions: 'Complete payment via redirect or check your phone for payment prompt'
          }
        });
      } 
      // Handle direct response with data field
      else if (flutterwaveResponse.data) {
        order.paymentResult.flutterwaveReference = flutterwaveResponse.data.flw_ref;
        order.paymentResult.txRef = flutterwaveResponse.data.tx_ref;
        order.momoPayment.reference = flutterwaveResponse.data.tx_ref;
        await order.save();

        res.json({
          orderId: order._id,
          reference,
          flutterwaveReference: flutterwaveResponse.data.flw_ref,
          txRef: flutterwaveResponse.data.tx_ref,
          status: 'pending',
          message: `Payment request initiated. ${process.env.MOMO_ENVIRONMENT === 'sandbox' ? '[SANDBOX MODE] ' : ''}You will receive a prompt on ${formattedPhone} to complete the ${network} Mobile Money payment.`,
          momoDetails: { 
            phoneNumber: formattedPhone, 
            network, 
            amount,
            provider: flutterwaveProvider,
            expiresIn: '10 minutes',
            environment: process.env.MOMO_ENVIRONMENT || 'sandbox',
            instructions: flutterwaveResponse.data.processor_response || 'Check your phone for payment prompt'
          }
        });
      } else {
        throw new Error('Unexpected Flutterwave response format');
      }
    } else {
      console.error('Flutterwave Error Response:', flutterwaveResponse);
      throw new Error(flutterwaveResponse.message || `Flutterwave API Error: ${JSON.stringify(flutterwaveResponse)}`);
    }

  } catch (error) {
    console.error('🔥 Flutterwave MoMo initiation error:', error);
    console.error('🔥 Error stack:', error.stack);
    res.status(500).json({ 
      message: error.message || 'MoMo payment initiation failed',
      environment: process.env.MOMO_ENVIRONMENT || 'sandbox',
      debug: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

const verifyMoMoPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    if (!reference) {
      return res.status(400).json({ message: 'Missing MoMo reference' });
    }

    // Verify with Flutterwave
    const options = {
      hostname: 'api.flutterwave.com',
      port: 443,
      path: `/v3/transactions/verify_by_reference?tx_ref=${reference}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
        'Content-Type': 'application/json'
      }
    };

    const flutterwaveVerification = await new Promise((resolve, reject) => {
      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (error) {
            reject(error);
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.end();
    });

    if (flutterwaveVerification.status !== 'success') {
      return res.status(400).json({ 
        message: flutterwaveVerification.message || 'Payment verification failed' 
      });
    }

    const paymentData = flutterwaveVerification.data;
    
    // Find order by reference or Flutterwave reference
    const order = await Order.findOne({
      $or: [
        { 'paymentResult.id': reference },
        { 'paymentResult.flutterwaveReference': paymentData.flw_ref },
        { 'paymentResult.txRef': reference }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update order based on Flutterwave verification
    if (paymentData.status === 'successful') {
      order.isPaid = true;
      order.paidAt = Date.now();
      order.paymentStatus = 'paid';
      order.momoPayment.confirmed = true;
      order.paymentResult.status = 'COMPLETED';
      order.paymentResult.flutterwaveData = {
        processor_response: paymentData.processor_response,
        created_at: paymentData.created_at,
        payment_type: paymentData.payment_type,
        currency: paymentData.currency,
        amount: paymentData.amount,
        charged_amount: paymentData.charged_amount
      };
      order.isNew = false;

      await order.save();

      // Send buyer emails (non-blocking)
      try {
        const user = order.user ? await User.findById(order.user).select('name email') : (req.user ? { name: req.user.name || 'Customer', email: req.user.email } : null);
        if (user && user.email) {
          await sendPaymentConfirmation(order, user);
          await sendOrderConfirmation(order, user);
        } else {
          console.warn('Skipping email: no user email available');
        }
      } catch (emailErr) {
        console.error('Email send error:', emailErr.message);
      }

      console.log(`✅ Flutterwave MoMo Payment Verified:`, {
        reference,
        amount: paymentData.amount,
        payment_type: paymentData.payment_type,
        processor_response: paymentData.processor_response,
        environment: process.env.MOMO_ENVIRONMENT || 'sandbox'
      });

      res.json({
        orderId: order._id,
        reference,
        flutterwaveReference: paymentData.flw_ref,
        status: 'paid',
        amount: paymentData.amount,
        currency: paymentData.currency,
        payment_type: paymentData.payment_type,
        processor_response: paymentData.processor_response,
        message: `MoMo payment verified successfully. ${process.env.MOMO_ENVIRONMENT === 'sandbox' ? '[SANDBOX MODE]' : ''}`,
        environment: process.env.MOMO_ENVIRONMENT || 'sandbox'
      });
    } else {
      // Payment failed or pending
      order.paymentResult.status = paymentData.status.toUpperCase();
      await order.save();

      res.status(400).json({
        orderId: order._id,
        reference,
        status: paymentData.status,
        message: `Payment ${paymentData.status}. ${paymentData.processor_response || 'Please try again.'}`,
        environment: process.env.MOMO_ENVIRONMENT || 'sandbox'
      });
    }

  } catch (error) {
    console.error('Flutterwave MoMo verification error:', error);
    res.status(500).json({ 
      message: error.message || 'MoMo verification failed',
      environment: process.env.MOMO_ENVIRONMENT || 'sandbox'
    });
  }
};

module.exports = {
  createPayPalOrder,
  capturePayPalPayment,
  initiateBankTransfer,
  verifyBankTransfer,
  initiateMoMoPayment,
  verifyMoMoPayment,
};
