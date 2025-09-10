import React from 'react';
import { useNavigate } from 'react-router-dom';
import './CategoryCard.css';

const CategoryCard = ({ title, description, image, category }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/products/${category}`);
  };

  return (
    <div className="category-card" onClick={handleClick}>
      <div className="category-image">
        <img src={image} alt={title} />
      </div>
      <div className="category-content">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
};

export default CategoryCard; 