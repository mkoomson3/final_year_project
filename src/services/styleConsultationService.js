// src/services/styleConsultationService.js
import axios from 'axios';

// Fetch products from public folder
const fetchProducts = async () => {
  try {
    const res = await fetch('/data/products.json');
    return await res.json();
  } catch (err) {
    console.error('❌ Failed to load products.json:', err);
    return [];
  }
};

// Match AI recommended images with actual products from database
const matchImagesWithProducts = async (aiImages, recommendationText) => {
  if (!aiImages || aiImages.length === 0) return [];
  
  try {
    const products = await fetchProducts();
    const matchedProducts = [];
    
    // Try to match AI images with product images
    aiImages.forEach(aiImageUrl => {
      // Extract filename from AI image URL
      const aiImageName = aiImageUrl.split('/').pop();
      
      // Find matching product by image name or similar characteristics
      const matchingProduct = products.find(product => {
        const productImageName = product.image?.split('/').pop();
        return productImageName === aiImageName || 
               product.image === aiImageUrl ||
               aiImageUrl.includes(productImageName?.replace('.avif', '').replace('.jpg', '').replace('.webp', ''));
      });
      
      if (matchingProduct) {
        matchedProducts.push({
          ...matchingProduct,
          aiRecommendedImage: aiImageUrl
        });
      } else {
        // If no exact match, try to find occasion-specific products
        const occasionProducts = findSimilarProducts(products, recommendationText);
        if (occasionProducts.length > 0 && matchedProducts.length < 6) {
          // Prioritize products that haven't been matched yet
          const availableProducts = occasionProducts.filter(p => 
            !matchedProducts.find(mp => mp.id === p.id)
          );
          
          if (availableProducts.length > 0) {
            const selectedProduct = availableProducts[0]; // Take the best match, not random
            matchedProducts.push({
              ...selectedProduct,
              aiRecommendedImage: aiImageUrl
            });
          }
        }
      }
    });
    
    // If we still don't have enough matches, add some relevant products
    if (matchedProducts.length < 3) {
      const additionalProducts = findSimilarProducts(products, recommendationText)
        .filter(p => !matchedProducts.find(mp => mp.id === p.id))
        .slice(0, 3 - matchedProducts.length);
      
      additionalProducts.forEach(product => {
        matchedProducts.push({
          ...product,
          aiRecommendedImage: product.image
        });
      });
    }
    
    return matchedProducts.slice(0, 6); // Limit to 6 recommendations
  } catch (error) {
    console.error('❌ Error matching images with products:', error);
    return [];
  }
};

// Occasion-specific keyword mapping for precise filtering
const occasionKeywords = {
  wedding: {
    primary: ['wedding', 'bridal', 'bride', 'gown', 'ceremony', 'matrimony'],
    secondary: ['white', 'ivory', 'elegant', 'formal', 'special'],
    exclude: ['casual', 'beach', 'summer', 'party', 'cocktail', 'work']
  },
  summer: {
    primary: ['summer', 'beach', 'vacation', 'tropical', 'sunny', 'hot'],
    secondary: ['light', 'airy', 'cotton', 'linen', 'sleeveless', 'short'],
    exclude: ['winter', 'warm', 'heavy', 'wool', 'formal', 'wedding']
  },
  formal: {
    primary: ['formal', 'business', 'office', 'professional', 'work', 'corporate'],
    secondary: ['elegant', 'sophisticated', 'classic', 'tailored'],
    exclude: ['casual', 'beach', 'party', 'summer', 'wedding']
  },
  party: {
    primary: ['party', 'cocktail', 'night out', 'clubbing', 'celebration', 'festive'],
    secondary: ['sparkle', 'sequin', 'glamorous', 'fun', 'trendy'],
    exclude: ['formal', 'wedding', 'work', 'casual', 'beach']
  },
  casual: {
    primary: ['casual', 'everyday', 'comfortable', 'relaxed', 'weekend'],
    secondary: ['cotton', 'denim', 'simple', 'basic', 'easy'],
    exclude: ['formal', 'wedding', 'party', 'business']
  },
  date: {
    primary: ['date', 'romantic', 'dinner', 'restaurant', 'evening'],
    secondary: ['elegant', 'feminine', 'pretty', 'chic'],
    exclude: ['casual', 'work', 'beach', 'wedding']
  }
};

// Detect the primary occasion from user message
const detectOccasion = (text) => {
  const lowerText = text.toLowerCase();
  
  for (const [occasion, keywords] of Object.entries(occasionKeywords)) {
    const primaryMatch = keywords.primary.some(keyword => lowerText.includes(keyword));
    if (primaryMatch) {
      return occasion;
    }
  }
  
  return null;
};

// Find products similar to the recommendation text with occasion-specific filtering
const findSimilarProducts = (products, recommendationText) => {
  if (!recommendationText) return products.slice(0, 6);

  const lowerText = recommendationText.toLowerCase();
  const detectedOccasion = detectOccasion(lowerText);
  
  console.log('🎯 Detected occasion:', detectedOccasion);
  
  let filteredProducts = products.filter(product => {
    const productName = product.name?.toLowerCase() || '';
    const productDesc = product.description?.toLowerCase() || '';
    const productCategory = product.category?.toLowerCase() || '';
    
    // If we detected a specific occasion, apply strict filtering
    if (detectedOccasion && occasionKeywords[detectedOccasion]) {
      const occasion = occasionKeywords[detectedOccasion];
      
      // Check if product should be excluded for this occasion
      const hasExcludedKeywords = occasion.exclude.some(keyword => 
        productName.includes(keyword) || productDesc.includes(keyword)
      );
      
      if (hasExcludedKeywords) {
        return false;
      }
      
      // Check for primary occasion keywords (must have at least one)
      const hasPrimaryKeywords = occasion.primary.some(keyword => 
        productName.includes(keyword) || productDesc.includes(keyword) || lowerText.includes(keyword)
      );
      
      // Check for secondary keywords (bonus points)
      const hasSecondaryKeywords = occasion.secondary.some(keyword => 
        productName.includes(keyword) || productDesc.includes(keyword)
      );
      
      return hasPrimaryKeywords || hasSecondaryKeywords;
    }
    
    // Fallback to general matching if no specific occasion detected
    const nameMatch = productName.includes(lowerText) || lowerText.includes(productName.split(' ')[0]);
    const categoryMatch = productCategory.includes(lowerText.split(' ')[0]);
    const descriptionMatch = productDesc.includes(lowerText.split(' ')[0]);
    
    return nameMatch || categoryMatch || descriptionMatch;
  });
  
  // If occasion-specific filtering returned too few results, add some general matches
  if (filteredProducts.length < 3 && detectedOccasion) {
    const generalMatches = products.filter(product => {
      const productName = product.name?.toLowerCase() || '';
      const productDesc = product.description?.toLowerCase() || '';
      
      // Avoid excluded keywords but be less strict
      const occasion = occasionKeywords[detectedOccasion];
      const hasStrictExclusions = occasion.exclude.slice(0, 2).some(keyword => 
        productName.includes(keyword) || productDesc.includes(keyword)
      );
      
      if (hasStrictExclusions) return false;
      
      return product.category?.toLowerCase() === 'women' || product.category?.toLowerCase() === 'men';
    }).filter(p => !filteredProducts.find(fp => fp.id === p.id));
    
    filteredProducts = [...filteredProducts, ...generalMatches.slice(0, 3 - filteredProducts.length)];
  }
  
  console.log(`🎯 Filtered ${filteredProducts.length} products for occasion: ${detectedOccasion}`);
  
  return filteredProducts.slice(0, 6);
};

const getStyleRecommendation = async (userMessage) => {
  try {
    // Step 1: Fetch AI recommendation with images from backend
    const response = await axios.post('/api/ai/ask-style', { userMessage });
    const recommendationText = response.data.response;
    const aiImages = response.data.images || [];

    console.log('✅ AI Response:', recommendationText);
    console.log('✅ AI Images:', aiImages);

    // Step 2: Match AI images with actual products for cart functionality
    const matchedProducts = await matchImagesWithProducts(aiImages, recommendationText);
    
    console.log('✅ Matched Products:', matchedProducts);

    return {
      response: recommendationText,
      images: aiImages, // Keep original AI images for display
      products: matchedProducts, // Add matched products for cart functionality
      suggestions: [
        "What dress suits a beach party?",
        "Suggest a dress for a formal dinner",
        "What's trending this season?",
        "What color suits a dark skin tone?",
        "Recommend something casual but chic",
        "What would look great on a curvy body?"
      ]
    };

  } catch (error) {
    console.error('❌ Error in getStyleRecommendation:', error.message);
    return {
      response: "Sorry, I couldn't fetch styling advice at the moment.",
      images: [],
      products: [],
      suggestions: []
    };
  }
};

const styleConsultationService = {
  getStyleRecommendation,
};

export default styleConsultationService;
