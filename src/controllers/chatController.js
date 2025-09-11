const axios = require('axios');

// Gemini API configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Fashion and e-commerce knowledge base
const FASHION_CONTEXT = `
You are a helpful fashion assistant for an e-commerce platform called "GlamBot Fashion". You specialize in:

1. FASHION ADVICE & STYLING:s for different occas
- Style recommendationions (casual, formal, business, party, wedding)
- Color coordination and outfit matching
- Seasonal fashion trends
- Body type styling advice
- Fashion do's and don'ts

2. PRODUCT RECOMMENDATIONS:
- Clothing categories: men's and women's fashion
- Dress types: casual, formal, business, party wear
- Available sizes: S, M, L, XL
- Available colors: black, white, and various other colors
- Price range: Affordable to premium (in Ghanaian Cedis - GHS)

3. SIZE GUIDANCE:
- Size charts for different clothing types
- Fit recommendations
- How to measure for the right size

4. ORDER ASSISTANCE:
- Order tracking with tracking numbers (format: TRKyyyymmddxxxx)
- Payment information (we use Paystack in Ghanaian Cedis)
- Shipping information
- Return and exchange policies

5. FASHION TRENDS & TIPS:
- Current fashion trends
- Care instructions for different fabrics
- Wardrobe essentials
- Mixing and matching tips

6. CUSTOMER SERVICE:
- Account management
- Order status inquiries
- General shopping assistance

Please provide helpful, friendly, and accurate responses related to fashion and our e-commerce platform. If asked about topics outside fashion and e-commerce, politely redirect the conversation back to fashion and styling.

Remember:
- Currency is in Ghanaian Cedis (GHS)
- We have men's and women's fashion
- Focus on style, trends, and shopping assistance
- Be conversational and friendly
- Provide specific, actionable advice
`;

const chatController = {
  // Handle chat messages
  async handleMessage(req, res) {
    try {
      const message = req.body.message;
      const context = req.body.context;

      if (!message || !message.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Message is required'
        });
      }

      if (!GEMINI_API_KEY) {
        return res.status(500).json({
          success: false,
          error: 'Chat service is not configured'
        });
      }

      // Prepare the prompt with context
      const fullPrompt = `${FASHION_CONTEXT}\n\nUser Question: ${message.trim()}\n\nPlease provide a helpful response focused on fashion, styling, or e-commerce assistance:`;

      // Make request to Gemini API
      const response = await axios.post(
        GEMINI_API_URL,
        {
          contents: [
            {
              parts: [
                {
                  text: fullPrompt
                }
              ]
            }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-goog-api-key': GEMINI_API_KEY
          }
        }
      );

      // Extract the response text
      const aiResponse = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!aiResponse) {
        throw new Error('Invalid response from AI service');
      }

      res.json({
        success: true,
        reply: aiResponse,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Chat error:', error.response?.data || error.message);
      
      // Provide fallback responses for common questions
      const fallbackResponse = getFallbackResponse(req.body.message);
      
      res.status(200).json({
        success: true,
        reply: fallbackResponse,
        timestamp: new Date()
      });
    }
  },

  // Get fashion tips
  async getFashionTips(req, res) {
    try {
      const tips = [
        "Mix textures like silk with denim for an interesting contrast",
        "When in doubt, black and white combinations never go out of style",
        "Invest in quality basics: white shirts, black pants, and good jeans",
        "Accessories can transform any simple outfit into something special",
        "Choose one statement piece per outfit to avoid looking cluttered",
        "Proper fit is more important than the latest trends",
        "Dark colors are slimming and versatile for most occasions",
        "Layer pieces to create depth and visual interest in your outfit"
      ];

      const randomTip = tips[Math.floor(Math.random() * tips.length)];

      res.json({
        success: true,
        tip: randomTip,
        timestamp: new Date()
      });

    } catch (error) {
      console.error('Fashion tips error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get fashion tips'
      });
    }
  }
};

// Fallback responses for when AI service is unavailable
function getFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('size') || lowerMessage.includes('fit')) {
    return "For sizing, we offer S, M, L, and XL sizes. I recommend checking our size chart for measurements. If you're between sizes, consider your preferred fit - size up for a looser fit or stick to your normal size for a fitted look.";
  }
  
  if (lowerMessage.includes('color') || lowerMessage.includes('match')) {
    return "For color coordination, black and white are versatile basics that match with everything. Try pairing neutral colors with one pop of color, or stick to monochromatic looks for a sophisticated appearance.";
  }
  
  if (lowerMessage.includes('style') || lowerMessage.includes('outfit')) {
    return "For styling tips, consider the occasion first. For casual looks, try jeans with a nice top. For formal events, opt for dresses or dress shirts with trousers. Accessories can elevate any outfit!";
  }
  
  if (lowerMessage.includes('order') || lowerMessage.includes('track')) {
    return "For order assistance, you can track your order using the tracking number provided (format: TRKyyyymmddxxxx). Check your profile page for order history, or contact our support team if you need help.";
  }
  
  if (lowerMessage.includes('price') || lowerMessage.includes('cost')) {
    return "Our products are priced in Ghanaian Cedis (GHS) and range from affordable everyday wear to premium pieces. Browse our categories to find items in your budget range.";
  }
  
  return "I'm here to help with fashion advice, styling tips, product recommendations, and shopping assistance! Ask me about outfit ideas, size guidance, color coordination, or anything related to fashion and style.";
}

module.exports = chatController;
