const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: false,
    ref: 'User'
  },
  orderItems: [
    {
      _id: false, // Disable automatic _id generation for subdocuments
      name: { type: String, required: true },
      quantity: { type: Number, required: true },
      image: { type: String, required: true },
      price: { type: Number, required: true },
      product: {
        type: String,
        required: true
      }
    }
  ],
  shippingAddress: {
    fullName: { type: String, required: false },
    phoneNumber: { type: String, required: false },
    address: { type: String, required: false },
    city: { type: String, required: false },
    region: { type: String, required: false },
    additionalInfo: { type: String, required: false }
  },
  paymentMethod: {
    type: String,
    required: true,
    enum: ['paystack', 'bank', 'momo']
  },
  paymentResult: {
    id: { type: String },
    status: { type: String },
    update_time: { type: String },
    email_address: { type: String }
  },
  bankTransfer: {
    bankName: { type: String },
    accountNumber: { type: String },
    accountName: { type: String },
    confirmed: { type: Boolean, default: false }
  },
  momoPayment: {
    phone: { type: String },
    network: { type: String },
    reference: { type: String },
    confirmed: { type: Boolean, default: false }
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0.0
  },
  isPaid: {
    type: Boolean,
    required: true,
    default: false
  },
  paidAt: {
    type: Date
  },
  paymentStatus: {
    type: String,
    default: 'pending',
    enum: ['pending', 'paid', 'failed']
  },
  isDelivered: {
    type: Boolean,
    required: true,
    default: false
  },
  deliveredAt: {
    type: Date
  },
  orderId: {
    type: String
  },

  // ✅ NEW FIELD FOR ADMIN ALERT
  isNewOrder: {
    type: Boolean,
    default: false
  }

}, {
  timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
