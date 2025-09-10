import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import './BuyerPage.css';

const BuyerPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  React.useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const categories = [
    {
      title: "Men's Collection",
      description: "Discover our latest men's formal and casual wear collection",
      category: 'mens',
      image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&auto=format&fit=crop',
      types: ['Formal Suits', 'Casual Wear', 'Traditional', 'Party Wear']
    },
    {
      title: "Women's Dresses",
      description: "Explore our exclusive women's fashion collection",
      category: 'womens',
      image: 'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=800&auto=format&fit=crop',
      types: ['Formal Dresses', 'Casual Wear', 'Traditional', 'Party Wear']
    },
    {
      title: "Kids' Dresses",
      description: "Find the perfect outfits for your little ones",
      category: 'kids',
      image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=800&auto=format&fit=crop',
      types: ['Formal Wear', 'Casual Wear', 'Traditional', 'Party Wear']
    }
  ];

  const handleCategoryClick = (category) => {
    navigate(`/products/${category}`);
  };

  return (
    <div className="buyer-page">
      <h1>Welcome to Our Store</h1>
      <div className="categories-grid">
        {categories.map((category) => (
          <div 
            key={category.category} 
            className="category-card"
            onClick={() => handleCategoryClick(category.category)}
          >
            <div className="category-image">
              <img src={category.image} alt={category.title} />
            </div>
            <div className="category-content">
              <h2>{category.title}</h2>
              <p>{category.description}</p>
              <div className="category-types">
                {category.types.map((type, index) => (
                  <span key={index} className="type-tag">{type}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BuyerPage; 