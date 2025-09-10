// Email validation
export const validateEmail = (email) => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

// Password validation
export const validatePassword = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  const errors = [];
  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters long`);
  }
  if (!hasUpperCase) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!hasLowerCase) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!hasNumbers) {
    errors.push('Password must contain at least one number');
  }
  if (!hasSpecialChar) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Phone number validation
export const validatePhone = (phone) => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone);
};

// Name validation
export const validateName = (name) => {
  const nameRegex = /^[a-zA-Z\s]{2,50}$/;
  return nameRegex.test(name);
};

// Address validation
export const validateAddress = (address) => {
  return address.length >= 5 && address.length <= 200;
};

// Postal code validation
export const validatePostalCode = (postalCode) => {
  const postalCodeRegex = /^[0-9]{5}(?:-[0-9]{4})?$/;
  return postalCodeRegex.test(postalCode);
};

// Product name validation
export const validateProductName = (name) => {
  const nameRegex = /^[a-zA-Z0-9\s\-_]{3,100}$/;
  return nameRegex.test(name);
};

// Price validation
export const validatePrice = (price) => {
  const numPrice = parseFloat(price);
  return !isNaN(numPrice) && numPrice > 0 && numPrice <= 1000000;
};

// Stock validation
export const validateStock = (stock) => {
  const numStock = parseInt(stock);
  return !isNaN(numStock) && numStock >= 0 && numStock <= 10000;
};

// Review validation
export const validateReview = (review) => {
  return review.length >= 10 && review.length <= 1000;
};

// Image validation
export const validateImage = (file) => {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB
  
  const errors = [];
  if (!validTypes.includes(file.type)) {
    errors.push('Invalid file type. Only JPEG, PNG, GIF and WebP images are allowed');
  }
  if (file.size > maxSize) {
    errors.push('File size too large. Maximum size is 5MB');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Form validation helper
export const validateForm = (values, rules) => {
  const errors = {};
  
  Object.keys(rules).forEach(field => {
    const value = values[field];
    const fieldRules = rules[field];
    
    if (fieldRules.required && !value) {
      errors[field] = 'This field is required';
      return;
    }
    
    if (value) {
      if (fieldRules.email && !validateEmail(value)) {
        errors[field] = 'Please enter a valid email address';
      }
      if (fieldRules.password) {
        const passwordValidation = validatePassword(value);
        if (!passwordValidation.isValid) {
          errors[field] = passwordValidation.errors[0];
        }
      }
      if (fieldRules.phone && !validatePhone(value)) {
        errors[field] = 'Please enter a valid phone number';
      }
      if (fieldRules.name && !validateName(value)) {
        errors[field] = 'Please enter a valid name (2-50 characters, letters only)';
      }
      if (fieldRules.address && !validateAddress(value)) {
        errors[field] = 'Please enter a valid address (5-200 characters)';
      }
      if (fieldRules.postalCode && !validatePostalCode(value)) {
        errors[field] = 'Please enter a valid postal code';
      }
      if (fieldRules.productName && !validateProductName(value)) {
        errors[field] = 'Please enter a valid product name (3-100 characters)';
      }
      if (fieldRules.price && !validatePrice(value)) {
        errors[field] = 'Please enter a valid price (greater than 0)';
      }
      if (fieldRules.stock && !validateStock(value)) {
        errors[field] = 'Please enter a valid stock quantity (0-10000)';
      }
      if (fieldRules.review && !validateReview(value)) {
        errors[field] = 'Review must be between 10 and 1000 characters';
      }
      if (fieldRules.minLength && value.length < fieldRules.minLength) {
        errors[field] = `Must be at least ${fieldRules.minLength} characters`;
      }
      if (fieldRules.maxLength && value.length > fieldRules.maxLength) {
        errors[field] = `Must be no more than ${fieldRules.maxLength} characters`;
      }
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}; 