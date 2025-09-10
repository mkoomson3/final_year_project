const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Load email templates
const loadTemplate = async (templateName) => {
  const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.hbs`);
  const template = await fs.readFile(templatePath, 'utf-8');
  return handlebars.compile(template);
};

// Send order confirmation email
const sendOrderConfirmation = async (order, user) => {
  const template = await loadTemplate('orderConfirmation');
  const html = template({
    orderNumber: order._id,
    customerName: user.name,
    orderItems: order.orderItems,
    totalAmount: order.totalPrice,
    shippingAddress: order.shippingAddress
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: `Order Confirmation - Order #${order._id}`,
    html
  });
};

// Send shipping notification
const sendShippingNotification = async (order, user) => {
  const template = await loadTemplate('shippingNotification');
  const html = template({
    orderNumber: order._id,
    customerName: user.name,
    trackingNumber: order.trackingNumber,
    estimatedDelivery: order.estimatedDelivery
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: `Your Order #${order._id} Has Been Shipped!`,
    html
  });
};

// Send payment confirmation
const sendPaymentConfirmation = async (order, user) => {
  const template = await loadTemplate('paymentConfirmation');
  const html = template({
    orderNumber: order._id,
    customerName: user.name,
    amount: order.totalPrice,
    paymentMethod: order.paymentMethod
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: `Payment Confirmation - Order #${order._id}`,
    html
  });
};

// Send password reset email
const sendPasswordReset = async (user, resetToken) => {
  const template = await loadTemplate('passwordReset');
  const html = template({
    name: user.name,
    resetLink: `${process.env.FRONTEND_URL}/reset-password/${resetToken}`
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Password Reset Request',
    html
  });
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  const template = await loadTemplate('welcome');
  const html = template({
    name: user.name
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: user.email,
    subject: 'Welcome to Our Store!',
    html
  });
};

// Send low stock alert to seller
const sendLowStockAlert = async (product, seller) => {
  const template = await loadTemplate('lowStockAlert');
  const html = template({
    productName: product.name,
    currentStock: product.countInStock
  });

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to: seller.email,
    subject: 'Low Stock Alert',
    html
  });
};

module.exports = {
  sendOrderConfirmation,
  sendShippingNotification,
  sendPaymentConfirmation,
  sendPasswordReset,
  sendWelcomeEmail,
  sendLowStockAlert
}; 