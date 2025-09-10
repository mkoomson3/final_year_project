import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children, allowedRoles, requireEmptyCart = false }) => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { items: cartItems } = useSelector((state) => state.cart);

  // Debug logging
  console.log('ProtectedRoute check:', { 
    user, 
    allowedRoles, 
    requireEmptyCart, 
    cartItems: cartItems?.length || 0,
    currentPath: location.pathname 
  });

  if (!user) {
    console.log('User not authenticated, redirecting to login');
    // Redirect to login with return path
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    console.log('User role not allowed, redirecting to home');
    // Redirect to home if user doesn't have required role
    return <Navigate to="/" replace />;
  }

  if (requireEmptyCart && cartItems && cartItems.length > 0) {
    console.log('Cart not empty, redirecting to cart');
    // Redirect to cart if cart is not empty
    return <Navigate to="/cart" replace />;
  }

  console.log('ProtectedRoute access granted');
  return children;
};

export default ProtectedRoute; 