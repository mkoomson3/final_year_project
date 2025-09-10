const express = require('express');
const router = express.Router();
const axios = require('axios');

// Enhanced dress image library with more categories and better mapping
const dressCatalog = {
  // Occasion-based
  wedding: [
    "/images/2males.webp",
    "/images/2female.jpg",
    "/images/1female.webp",
    "/images/3female.jpg"
  ],
  funeral: [
    "/images/2ffemale.webp",
    "/images/2fmale.jpg",
    "/images/1fmale.webp",
    "/images/4fmales.jpg"
  ],
  summer: [
    "/images/3_women.avif",
    "/images/4_women.avif",
    "/images/5_women.avif",
    "/images/5_men.avif"
  ],
  formal: [
    "/images/1_men.avif",
    "/images/1_women.avif",
    "/images/4_men.avif",
    "/images/3males.webp"
  ],
  casual: [
    "/images/5_women.avif",
    "/images/3_men.avif",
    "/images/4_women.avif"
  ],
  
  // Style-based
  elegant: [
    "/images/1_women.avif",
    "/images/2female.jpg",
    "/images/3female.jpg"
  ],
  cocktail: [
    "/images/2_men.avif",
    "/images/2_women.avif",
    "/images/4ffemales.webp"
  ],
  maxi: [
    "/images/1_women.avif",
    "/images/3_women.avif"
  ],
  
  // Color-based
  black: [
    "/images/2ffemale.webp",
    "/images/2fmale.jpg",
    "/images/1fmale.webp"
  ],
  white: [
    "/images/2female.jpg",
    "/images/1female.webp",
    "/images/3female.jpg",
    "/images/5_women.avif"
  ],
  blue: [
    "/images/1_men.avif",
    "/images/4_men.avif"
  ],
  
  // Gender-specific
  women: [
    "/images/1_women.avif",
    "/images/2_women.avif",
    "/images/3_women.avif",
    "/images/4_women.avif",
    "/images/5_women.avif",
    "/images/2female.jpg",
    "/images/1female.webp",
    "/images/3female.jpg",
    "/images/2ffemale.webp",
    "/images/4ffemales.webp"
  ],
  men: [
    "/images/1_men.avif",
    "/images/2_men.avif",
    "/images/3_men.avif",
    "/images/4_men.avif",
    "/images/5_men.avif",
    "/images/2males.webp",
    "/images/3males.webp",
    "/images/2fmale.jpg",
    "/images/1fmale.webp",
    "/images/4fmales.jpg"
  ]
};

// POST /api/ai/ask-style
router.post('/ask-style', async (req, res) => {
  const { userMessage } = req.body;

  if (!userMessage || userMessage.trim() === '') {
    return res.status(400).json({ error: 'User message is required.' });
  }

  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a helpful and stylish AI fashion assistant for an eCommerce dress shop.
You give friendly, trendy, and practical styling advice based on user questions and preferences.
Always mention relevant keywords from these categories in your response:
- Occasions: wedding, funeral, summer, formal, casual
- Styles: elegant, cocktail, maxi
- Colors: black, white, blue
- Gender: women, men
Include multiple relevant keywords to show more dress options.
Respond in plain text only.`
          },
          {
            role: 'user',
            content: userMessage,
          },
        ],
        temperature: 0.8,
        max_tokens: 700,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Fashion AI Assistant',
          'Content-Type': 'application/json',
        },
      }
    );

    const aiResponse = response.data.choices[0].message.content;
    console.log('✅ AI responded:', aiResponse);

    // Enhanced keyword matching for multiple categories
    let matchedImages = [];
    const responseText = aiResponse.toLowerCase();
    
    // Collect all matching images from different categories
    const allMatches = new Set();
    
    for (const key in dressCatalog) {
      if (responseText.includes(key)) {
        dressCatalog[key].forEach(image => allMatches.add(image));
      }
    }
    
    // Convert to array and limit to 8 images for better UI
    matchedImages = Array.from(allMatches).slice(0, 8);
    
    // Fallback to women's collection if no matches found
    if (matchedImages.length === 0) {
      matchedImages = dressCatalog.women.slice(0, 6);
    }

    res.json({ response: aiResponse, images: matchedImages });
  } catch (error) {
    console.error('❌ OpenRouter error:', error.response?.data || error.message);
    res.status(500).json({ error: 'AI service failed. Please try again later.' });
  }
});

module.exports = router;
