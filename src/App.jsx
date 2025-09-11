import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './Components/Navbar/Navbar';
import Footer from './Components/Footer/Footer';
import Chatbot from './Components/Chatbot';
import LandingPage from './Pages/LandingPage';
import Shop from './Pages/Shop';
import ShopCategory from './Pages/ShopCategory';
import Product from './Pages/Product';
import Cart from './Pages/Cart';
import Checkout from './Pages/Checkout';
import OrderConfirmation from './Pages/OrderConfirmation';
import OrderDetails from './Pages/OrderDetails';
import OrderTracking from './Pages/OrderTracking';
import PaymentSuccess from './Pages/PaymentSuccess';
import PaymentFailed from './Pages/PaymentFailed';
import ShippingInfo from './Pages/ShippingInfo';
import LoginSignup from './Pages/LoginSignup';
import Profile from './Pages/Profile';
import ProtectedRoute from './Components/ProtectedRoute';
import FloatingTryOn from './Components/FloatingTryOn/FloatingTryOn';
import StyleConsultant from './Components/StyleConsultant/StyleConsultant';
import Company from './Pages/Company';
import About from './Pages/About';
import Contact from './Pages/Contact';
import HelpCenter from './Pages/HelpCenter';
import './App.css';

    // Debug logging for all component imports 
console.log('=== COMPONENT IMPORT DEBUG ===');
console.log('Navbar:', typeof Navbar, Navbar);
console.log('Footer:', typeof Footer, Footer);
console.log('LandingPage:', typeof LandingPage, LandingPage);
console.log('Shop:', typeof Shop, Shop);
console.log('ShopCategory:', typeof ShopCategory, ShopCategory);
console.log('Product:', typeof Product, Product);
console.log('Cart:', typeof Cart, Cart);
console.log('Checkout:', typeof Checkout, Checkout);
console.log('OrderConfirmation:', typeof OrderConfirmation, OrderConfirmation);
console.log('PaymentSuccess:', typeof PaymentSuccess, PaymentSuccess);
console.log('PaymentFailed:', typeof PaymentFailed, PaymentFailed);
console.log('ShippingInfo:', typeof ShippingInfo, ShippingInfo);
console.log('LoginSignup:', typeof LoginSignup, LoginSignup);
console.log('Profile:', typeof Profile, Profile);
console.log('ProtectedRoute:', typeof ProtectedRoute, ProtectedRoute);
console.log('FloatingTryOn:', typeof FloatingTryOn, FloatingTryOn);
console.log('StyleConsultant:', typeof StyleConsultant, StyleConsultant);
console.log('Company:', typeof Company, Company);
console.log('About:', typeof About, About);
console.log('Contact:', typeof Contact, Contact);
console.log('HelpCenter:', typeof HelpCenter, HelpCenter);
console.log('=== END DEBUG ===');

const App = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/category/:category" element={<ShopCategory />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          
          {/* Company & Information Pages */}
          <Route path="/company" element={<Company />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/help-center" element={<HelpCenter />} />
          
          <Route 
            path="/login" 
            element={
              !user ? <LoginSignup /> : <Navigate to="/" replace />
            } 
          />
          <Route 
            path="/register" 
            element={
              !user ? <LoginSignup /> : <Navigate to="/" replace />
            } 
          />
          
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/checkout" 
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/order-confirmation" 
            element={
              <ProtectedRoute>
                <OrderConfirmation />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/orders/:orderId" 
            element={
              <ProtectedRoute>
                <OrderDetails />
              </ProtectedRoute>
            } 
          />
          <Route path="/track-order" element={<OrderTracking />} />
          <Route 
            path="/shipping-info" 
            element={
              <ProtectedRoute>
                <ShippingInfo />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/payment/success" 
            element={<PaymentSuccess />} 
          />
          <Route 
            path="/payment/failed" 
            element={<PaymentFailed />} 
          />
        </Routes>
        <Footer />
        <FloatingTryOn />
        <StyleConsultant />
        <Chatbot />
        <ToastContainer 
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
    </Router>
  );
}

export default App;