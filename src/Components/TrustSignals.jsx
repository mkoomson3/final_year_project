import React, { useState } from 'react';
import ReviewForm from './ReviewForm';
import './TrustSignals.css';

const TrustSignals = ({ productId }) => {
  const [reviews, setReviews] = useState([
    {
      id: 1,
      name: "Sarah M.",
      rating: 5,
      date: "2024-03-15",
      comment: "Excellent shopping experience! Fast delivery and great product quality.",
      verified: true
    },
    {
      id: 2,
      name: "John D.",
      rating: 5,
      date: "2024-03-14",
      comment: "Very satisfied with my purchase. The product exceeded my expectations.",
      verified: true
    },
    {
      id: 3,
      name: "Emily R.",
      rating: 4,
      date: "2024-03-13",
      comment: "Good service and competitive prices. Will shop here again!",
      verified: true
    }
  ]);

  const [stats, setStats] = useState({
    totalReviews: 1250,
    averageRating: 4.8,
    verifiedBuyers: 98,
    responseRate: 95
  });

  const [showReviewForm, setShowReviewForm] = useState(false);

  const handleReviewSubmit = async (reviewData) => {
    try {
      // Here you would typically make an API call to submit the review
      // For now, we'll simulate adding a new review
      const newReview = {
        id: reviews.length + 1,
        name: "You", // This would come from the user's profile
        rating: reviewData.rating,
        date: new Date().toISOString(),
        comment: reviewData.comment,
        verified: true
      };

      setReviews(prevReviews => [newReview, ...prevReviews]);
      
      // Update stats
      setStats(prevStats => ({
        ...prevStats,
        totalReviews: prevStats.totalReviews + 1,
        averageRating: (
          (prevStats.averageRating * prevStats.totalReviews + reviewData.rating) /
          (prevStats.totalReviews + 1)
        ).toFixed(1)
      }));

      setShowReviewForm(false);
    } catch (error) {
      console.error('Failed to submit review:', error);
      throw error;
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <i 
        key={index}
        className={`fas fa-star ${index < rating ? 'filled' : ''}`}
      />
    ));
  };

  return (
    <div className="trust-signals">
      <div className="trust-header">
        <h2>Customer Trust Signals</h2>
        <div className="overall-rating">
          <div className="rating-number">{stats.averageRating}</div>
          <div className="rating-stars">
            {renderStars(Math.round(stats.averageRating))}
          </div>
          <div className="rating-count">
            Based on {stats.totalReviews} reviews
          </div>
        </div>
      </div>

      <div className="trust-stats">
        <div className="stat-item">
          <i className="fas fa-check-circle"></i>
          <span>{stats.verifiedBuyers}% Verified Buyers</span>
        </div>
        <div className="stat-item">
          <i className="fas fa-reply"></i>
          <span>{stats.responseRate}% Response Rate</span>
        </div>
      </div>

      <div className="recent-reviews">
        <div className="reviews-header">
          <h3>Recent Customer Reviews</h3>
          <button 
            className="write-review-btn"
            onClick={() => setShowReviewForm(!showReviewForm)}
          >
            {showReviewForm ? 'Cancel' : 'Write a Review'}
          </button>
        </div>

        {showReviewForm && (
          <ReviewForm 
            onSubmit={handleReviewSubmit}
            productId={productId}
          />
        )}

        <div className="reviews-grid">
          {reviews.map(review => (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <div className="reviewer-info">
                  <span className="reviewer-name">{review.name}</span>
                  {review.verified && (
                    <span className="verified-badge">
                      <i className="fas fa-check-circle"></i>
                      Verified Purchase
                    </span>
                  )}
                </div>
                <div className="review-date">
                  {new Date(review.date).toLocaleDateString()}
                </div>
              </div>
              <div className="review-rating">
                {renderStars(review.rating)}
              </div>
              <p className="review-comment">{review.comment}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="trust-badges">
        <div className="trust-badge">
          <i className="fas fa-medal"></i>
          <span>Top Rated Seller</span>
        </div>
        <div className="trust-badge">
          <i className="fas fa-award"></i>
          <span>Customer Satisfaction</span>
        </div>
        <div className="trust-badge">
          <i className="fas fa-thumbs-up"></i>
          <span>Recommended</span>
        </div>
      </div>
    </div>
  );
};

export default TrustSignals; 