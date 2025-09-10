# Shop Here - Modern E-Commerce Platform

A comprehensive e-commerce platform built with React, Node.js, and MongoDB. Features multi-role authentication, advanced payment integration (PayPal, Bank Transfer, Mobile Money), and a beautiful responsive UI. Created by **Michael and Perdita**.

## 🌟 Features

### Authentication & User Management
- **JWT-based authentication** with secure token handling
- **Multi-role system**: Buyer, Seller, Admin with role-based access control
- **Admin protection system** with validation to prevent unauthorized admin creation
- **Password encryption** using bcrypt with salt rounds
- **Protected routes** and middleware authentication
- **User profile management** with shop information for sellers

### User Interface
- Modern, responsive design
- Beautiful product showcases
- Category-based navigation
- Interactive product cards
- Smooth animations and transitions
- Mobile-first approach
- Dark/Light mode support

### Shopping Features
- Product browsing and filtering
- Shopping cart functionality
- Wishlist management
- Product quick view
- Special offers and discounts
- Newsletter subscription
- Real-time cart updates
- Order history tracking

### User Experience
- Intuitive navigation
- Fast loading times
- Smooth transitions
- Clear call-to-actions
- Responsive design for all devices
- Loading states and error handling
- Form validation
- Toast notifications

## 🛠️ Technologies Used

- **Frontend Framework**: React.js 18
- **State Management**: Redux Toolkit
- **Styling**: CSS3 with modern features
- **Routing**: React Router v6
- **API Integration**: Axios for RESTful APIs
- **Authentication**: JWT (JSON Web Tokens)
- **Database**: MongoDB
- **Backend**: Node.js with Express
- **Image Optimization**: Responsive images with lazy loading
- **Development Tools**: 
  - Create React App
  - ESLint
  - Prettier
  - Nodemon (for backend)

## 📁 Project Structure

```
my-app/
├── src/
│   ├── Components/         # Reusable UI components
│   ├── Pages/             # Main page components
│   ├── store/             # Redux store configuration
│   │   ├── slices/        # Redux slices
│   │   └── index.js       # Store configuration
│   ├── auth/              # Authentication components
│   │   ├── components/    # Auth-related components
│   │   ├── pages/         # Auth pages
│   │   └── styles/        # Auth-specific styles
│   ├── assets/            # Static assets (images, icons)
│   ├── styles/            # Global styles
│   └── utils/             # Utility functions
├── server/                # Backend server code
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   └── middleware/       # Custom middleware
├── public/               # Public assets
└── package.json         # Project dependencies
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or Atlas)

### Installation

1. Clone the repository:
```bash
git clone [repository-url]
cd my-app
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Set up environment variables:
Create a `.env` file in the root directory:
```
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

4. Start the backend server:
```bash
npm run server
# or
yarn server
```

5. Start the frontend development server:
```bash
npm start
# or
yarn start
```

6. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## 🎨 Key Components

### Authentication System
- Secure login/register forms
- Protected routes
- Role-based access
- Profile management
- Password reset functionality

### Shop Page
The main shopping interface featuring:
- Hero banner with call-to-action
- Category showcase (Men's and Women's collections)
- Featured products section
- Special offers
- Newsletter subscription
- Product filtering and sorting

### Product Cards
Interactive product displays with:
- High-quality product images
- Quick view functionality
- Add to cart button
- Price display
- Hover effects
- Wishlist integration

### Shopping Cart
Full-featured cart functionality:
- Add/remove items
- Quantity adjustment
- Price calculation
- Checkout process
- Order summary
- Shipping options

### Profile Management
User profile features:
- Personal information
- Order history
- Address management
- Password change
- Account settings

## 💻 Development

### Code Style
- Follow ESLint configuration
- Use Prettier for code formatting
- Follow React best practices
- Implement component-based architecture
- Use TypeScript for type safety

### State Management
- Redux for global state
- Local state for component-specific data
- Async actions for API calls
- Redux Toolkit for simplified Redux logic

### Styling Guidelines
- Use CSS modules for component-specific styles
- Follow BEM naming convention
- Implement responsive design
- Use CSS variables for theming
- Support dark/light mode

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop (1920px and below)
- Tablet (1024px and below)
- Mobile (768px and below)
- Small mobile devices (480px and below)

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:
```
PORT=5000
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

### API Configuration
Configure API endpoints in `src/config/api.js`

## 🧪 Testing

Run tests using:
```bash
npm test
# or
yarn test
```

## 📦 Build

Create a production build:
```bash
npm run build
# or
yarn build
```

## 🔄 Deployment

1. Build the project
2. Deploy the `build` folder to your hosting service
3. Configure environment variables on the hosting platform
4. Set up MongoDB connection
5. Configure CORS settings

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- React.js team
- Redux team
- MongoDB team
- All contributors and supporters

## 📞 Support

For support, email [your-email] or create an issue in the repository.

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/users
Content-Type: application/json

{
  "name": "string",
  "email": "string",
  "password": "string",
  "role": "buyer" | "seller"
}
```
**Response**: `201 Created`
```json
{
  "_id": "string",
  "name": "string",
  "email": "string",
  "role": "string",
  "isAdmin": boolean,
  "token": "string"
}
```

#### Login User
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "string",
  "password": "string",
  "role": "buyer" | "seller"
}
```
**Response**: `200 OK`
```json
{
  "_id": "string",
  "name": "string",
  "email": "string",
  "role": "string",
  "isAdmin": boolean,
  "token": "string"
}
```

#### Get User Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```
**Response**: `200 OK`
```json
{
  "_id": "string",
  "name": "string",
  "email": "string",
  "role": "string",
  "isAdmin": boolean
}
```

### Product Endpoints

#### Get All Products
```http
GET /api/products
Query Parameters:
  - category: string
  - dressType: string
  - size: string
  - color: string
  - minPrice: number
  - maxPrice: number
```
**Response**: `200 OK`
```json
[
  {
    "_id": "string",
    "name": "string",
    "description": "string",
    "price": number,
    "category": "string",
    "dressType": "string",
    "size": ["string"],
    "color": ["string"],
    "image": "string",
    "countInStock": number,
    "material": "string",
    "brand": "string",
    "seller": {
      "_id": "string",
      "name": "string",
      "email": "string"
    }
  }
]
```

#### Get Single Product
```http
GET /api/products/:id
```
**Response**: `200 OK`
```json
{
  "_id": "string",
  "name": "string",
  "description": "string",
  "price": number,
  "category": "string",
  "dressType": "string",
  "size": ["string"],
  "color": ["string"],
  "image": "string",
  "countInStock": number,
  "material": "string",
  "brand": "string",
  "seller": {
    "_id": "string",
    "name": "string",
    "email": "string"
  }
}
```

#### Create Product (Seller Only)
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "string",
  "description": "string",
  "price": number,
  "category": "string",
  "dressType": "string",
  "size": ["string"],
  "color": ["string"],
  "image": "string",
  "countInStock": number,
  "material": "string",
  "brand": "string"
}
```
**Response**: `201 Created`

#### Update Product (Seller Only)
```http
PUT /api/products/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "string",
  "description": "string",
  "price": number,
  // ... other fields
}
```
**Response**: `200 OK`

#### Delete Product (Seller Only)
```http
DELETE /api/products/:id
Authorization: Bearer <token>
```
**Response**: `200 OK`

### Order Endpoints

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderItems": [
    {
      "product": "string",
      "name": "string",
      "image": "string",
      "price": number,
      "quantity": number
    }
  ],
  "shippingAddress": {
    "address": "string",
    "city": "string",
    "postalCode": "string",
    "country": "string"
  },
  "paymentMethod": "string",
  "totalPrice": number
}
```
**Response**: `201 Created`

#### Get Order by ID
```http
GET /api/orders/:id
Authorization: Bearer <token>
```
**Response**: `200 OK`
```json
{
  "_id": "string",
  "orderItems": [...],
  "shippingAddress": {...},
  "paymentMethod": "string",
  "totalPrice": number,
  "isPaid": boolean,
  "paidAt": "date",
  "isDelivered": boolean,
  "deliveredAt": "date",
  "user": {
    "_id": "string",
    "name": "string",
    "email": "string"
  }
}
```

#### Get User Orders
```http
GET /api/orders/myorders
Authorization: Bearer <token>
```
**Response**: `200 OK`
```json
[
  {
    "_id": "string",
    "orderItems": [...],
    "totalPrice": number,
    "isPaid": boolean,
    "paidAt": "date",
    "isDelivered": boolean
  }
]
```

#### Update Order to Paid
```http
PUT /api/orders/:id/pay
Authorization: Bearer <token>
Content-Type: application/json

{
  "id": "string",
  "status": "string",
  "update_time": "string",
  "email_address": "string"
}
```
**Response**: `200 OK`

#### Update Order to Delivered (Admin Only)
```http
PUT /api/orders/:id/deliver
Authorization: Bearer <token>
```
**Response**: `200 OK`

### Error Responses

All endpoints may return the following error responses:

```json
{
  "message": "string"
}
```

Common status codes:
- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

### Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```http
Authorization: Bearer <token>
```

### Rate Limiting

API requests are limited to:
- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated users

### CORS

The API supports CORS for the following origins:
- http://localhost:3000
- http://0.0.0.0:3000

---

Made with ❤️ by [Your Name]
