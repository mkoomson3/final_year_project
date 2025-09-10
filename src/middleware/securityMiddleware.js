const rateLimit = require('express-rate-limit');
const csrf = require('csurf');
const { body, validationResult, sanitizeBody } = require('express-validator');
const helmet = require('helmet');

// Rate limiting middleware
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes'
});

// CSRF protection middleware
const csrfProtection = csrf({ cookie: true });

// Input validation middleware
const validateInput = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Sanitization middleware
const sanitizeInput = (req, res, next) => {
  sanitizeBody('*').trim().escape();
  next();
};

// Product validation rules
const productValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ min: 3, max: 100 }).withMessage('Product name must be between 3 and 100 characters')
    .matches(/^[a-zA-Z0-9\s\-_]+$/).withMessage('Product name can only contain letters, numbers, spaces, hyphens and underscores'),
  
  body('price')
    .isFloat({ min: 0.01 }).withMessage('Price must be a positive number greater than 0')
    .custom((value) => {
      if (value > 1000000) {
        throw new Error('Price cannot exceed 1,000,000');
      }
      return true;
    }),
  
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 2000 }).withMessage('Description must be between 10 and 2000 characters'),
  
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isIn(['mens', 'womens', 'kids']).withMessage('Invalid category'),
  
  body('countInStock')
    .isInt({ min: 0 }).withMessage('Stock count must be a positive number')
    .custom((value) => {
      if (value > 10000) {
        throw new Error('Stock count cannot exceed 10,000');
      }
      return true;
    }),
  
  body('images')
    .isArray().withMessage('Images must be an array')
    .custom((images) => {
      if (images.length === 0) {
        throw new Error('At least one image is required');
      }
      if (images.length > 10) {
        throw new Error('Maximum 10 images allowed');
      }
      return true;
    })
];

// User validation rules
const userValidationRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email')
    .normalizeEmail(),
  
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number and one special character'),
  
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Name can only contain letters and spaces'),
  
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage('Please enter a valid phone number'),
  
  body('address')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 }).withMessage('Address must be between 5 and 200 characters')
];

// Order validation rules
const orderValidationRules = [
  body('shippingAddress.address')
    .trim()
    .notEmpty().withMessage('Address is required')
    .isLength({ min: 5, max: 200 }).withMessage('Address must be between 5 and 200 characters'),
  
  body('shippingAddress.city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isLength({ min: 2, max: 50 }).withMessage('City must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('City can only contain letters and spaces'),
  
  body('shippingAddress.postalCode')
    .trim()
    .notEmpty().withMessage('Postal code is required')
    .matches(/^[0-9]{5}(?:-[0-9]{4})?$/).withMessage('Please enter a valid postal code'),
  
  body('shippingAddress.country')
    .trim()
    .notEmpty().withMessage('Country is required')
    .isLength({ min: 2, max: 50 }).withMessage('Country must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/).withMessage('Country can only contain letters and spaces'),
  
  body('paymentMethod')
    .trim()
    .notEmpty().withMessage('Payment method is required')
    .isIn(['credit_card', 'paypal', 'stripe']).withMessage('Invalid payment method'),
  
  body('items')
    .isArray().withMessage('Order items must be an array')
    .notEmpty().withMessage('Order must contain at least one item')
    .custom((items) => {
      if (items.length > 50) {
        throw new Error('Order cannot contain more than 50 items');
      }
      return true;
    })
];

// Review validation rules
const reviewValidationRules = [
  body('rating')
    .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  
  body('comment')
    .trim()
    .notEmpty().withMessage('Review comment is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Review must be between 10 and 1000 characters')
    .matches(/^[^<>]*$/).withMessage('Review cannot contain HTML tags')
];

// Security headers middleware
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://www.paypal.com'],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://api.paypal.com']
    }
  },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
  crossOriginResourcePolicy: { policy: 'same-site' },
  dnsPrefetchControl: true,
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: true,
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true
});

module.exports = {
  apiLimiter,
  csrfProtection,
  validateInput,
  sanitizeInput,
  productValidationRules,
  userValidationRules,
  orderValidationRules,
  reviewValidationRules,
  securityHeaders
}; 