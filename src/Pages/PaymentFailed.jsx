import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const PaymentFailed = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [errorDetails, setErrorDetails] = useState({});
  
  const reference = searchParams.get('reference');
  const error = searchParams.get('error');

  useEffect(() => {
    setErrorDetails({
      reference,
      error,
      timestamp: new Date().toLocaleString()
    });
    
    if (error === 'missing_reference') {
      toast.error('Payment reference is missing');
    } else if (error === 'callback_error') {
      toast.error('Payment callback error occurred');
    } else {
      toast.error('Payment failed or was cancelled');
    }
  }, [reference, error]);

  const handleRetryPayment = () => {
    navigate('/cart');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const handleContactSupport = () => {
    // You can implement this to open a support chat or redirect to contact page
    const supportEmail = 'support@yourstore.com';
    const subject = `Payment Issue - Reference: ${reference || 'N/A'}`;
    const body = `Hello,\n\nI encountered an issue with my payment.\n\nReference: ${reference || 'N/A'}\nError: ${error || 'Payment failed'}\nTime: ${new Date().toLocaleString()}\n\nPlease assist me with this issue.\n\nThank you.`;
    
    window.location.href = `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="payment-failed-container">
      <div className="payment-failed-card">
        <div className="error-icon">
          ❌
        </div>
        
        <h1>Payment Failed</h1>
        
        <div className="error-message">
          <p>Unfortunately, your payment could not be processed.</p>
          <p>This could be due to various reasons such as:</p>
          <ul>
            <li>Insufficient funds</li>
            <li>Network connectivity issues</li>
            <li>Payment was cancelled</li>
            <li>Card/account restrictions</li>
          </ul>
        </div>

        {reference && (
          <div className="error-details">
            <h3>Transaction Details</h3>
            <div className="detail-row">
              <span>Reference:</span>
              <span>{reference}</span>
            </div>
            {error && (
              <div className="detail-row">
                <span>Error:</span>
                <span>{error.replace(/_/g, ' ')}</span>
              </div>
            )}
            <div className="detail-row">
              <span>Time:</span>
              <span>{errorDetails.timestamp}</span>
            </div>
          </div>
        )}

        <div className="help-text">
          <p>Don't worry! Your items are still in your cart.</p>
          <p>You can try again or contact our support team for assistance.</p>
        </div>

        <div className="action-buttons">
          <button onClick={handleRetryPayment} className="btn-primary">
            Try Again
          </button>
          <button onClick={handleContactSupport} className="btn-secondary">
            Contact Support
          </button>
          <button onClick={handleGoHome} className="btn-tertiary">
            Go to Home
          </button>
        </div>
      </div>
      
      <style jsx>{`
        .payment-failed-container {
          min-height: 80vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          background-color: #f5f5f5;
        }
        
        .payment-failed-card {
          background: white;
          border-radius: 12px;
          padding: 40px;
          max-width: 500px;
          width: 100%;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        
        .error-icon {
          font-size: 4rem;
          margin-bottom: 20px;
        }
        
        h1 {
          color: #d32f2f;
          margin-bottom: 30px;
          font-size: 2rem;
        }
        
        .error-message {
          text-align: left;
          margin: 20px 0;
          color: #666;
          line-height: 1.6;
        }
        
        .error-message ul {
          margin: 15px 0;
          padding-left: 20px;
        }
        
        .error-message li {
          margin-bottom: 5px;
        }
        
        .error-details {
          background: #fff3e0;
          border-left: 4px solid #ff9800;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
          text-align: left;
        }
        
        .error-details h3 {
          margin-bottom: 15px;
          color: #333;
        }
        
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          padding: 5px 0;
        }
        
        .detail-row span:first-child {
          font-weight: 600;
          color: #666;
        }
        
        .detail-row span:last-child {
          color: #333;
          word-break: break-word;
        }
        
        .help-text {
          margin: 20px 0;
          color: #666;
          line-height: 1.6;
        }
        
        .action-buttons {
          display: flex;
          flex-direction: column;
          gap: 15px;
          margin-top: 30px;
        }
        
        .btn-primary, .btn-secondary, .btn-tertiary {
          width: 100%;
          padding: 12px 20px;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .btn-primary {
          background: #00C853;
          color: white;
        }
        
        .btn-primary:hover {
          background: #00A843;
        }
        
        .btn-secondary {
          background: #ff9800;
          color: white;
        }
        
        .btn-secondary:hover {
          background: #f57c00;
        }
        
        .btn-tertiary {
          background: #f5f5f5;
          color: #333;
          border: 1px solid #ddd;
        }
        
        .btn-tertiary:hover {
          background: #e0e0e0;
        }
        
        @media (min-width: 600px) {
          .action-buttons {
            flex-direction: row;
          }
          
          .btn-primary, .btn-secondary, .btn-tertiary {
            flex: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default PaymentFailed;
