# Marketplace Frontend

React frontend application for the Marketplace Backend API.

## Features

- ✅ User authentication (Login/Logout)
- ✅ Product listing and details
- ✅ Shopping cart functionality
- ✅ Protected routes
- ✅ Responsive design

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Backend API

Make sure the backend server is running on `http://localhost:3000`

## Test Credentials

- Email: `john.doe@example.com`
- Password: `password123`

## Project Structure

```
src/
├── components/     # Reusable components (Navbar, ProductCard, Cart)
├── pages/          # Page components (Login, Products, ProductDetail)
├── context/        # React Context (AuthContext, CartContext)
├── services/       # API service functions
└── App.jsx         # Main app component with routing
```

