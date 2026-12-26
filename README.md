# AirVault — Advanced Air Parts Pty Ltd

Omnichannel B2B & trade e-commerce platform for **Advanced Air Parts Pty Ltd** (Guildford, NSW 2161), supplying residential, commercial, and industrial HVAC spare parts, air filtration media, compressors, fan motors, run capacitors, and refrigeration brassware to licensed Australian tradespeople.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS v4, Redux Toolkit, React Router v7, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express 5, MongoDB / Mongoose 9, JWT Authentication, bcryptjs, Multer, Cloudinary, Helmet, CORS, Rate Limiting
- **Dispatch Integration:** Australia Post eParcel / Express & StarTrack Road Express + Guildford Trade Counter Click & Collect

## Project Structure
```text
AirVault/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/       # Header, Footer, StickyCallButton, MainLayout, AdminLayout
│   │   │   ├── common/       # Button, Input, Modal, Badge, Loader, EmptyState, Breadcrumb
│   │   │   ├── products/     # ProductCard, ProductGrid, ProductFilterBar, CategoryCard
│   │   │   ├── cart/         # CartDrawer, CartItemRow, OrderSummary
│   │   │   └── admin/        # StatCard, ProductFormModal, OrderStatusBadge
│   │   ├── pages/
│   │   │   ├── auth/         # LoginPage, RegisterPage
│   │   │   ├── products/     # ProductsPage, ProductDetailPage
│   │   │   ├── customer/     # CartPage, CheckoutPage, OrdersPage, ProfilePage
│   │   │   └── admin/        # AdminDashboard, AdminProducts, AdminOrders, AdminUsers
│   │   ├── redux/            # store, authSlice, cartSlice, productSlice, orderSlice, uiSlice
│   │   ├── services/         # api, authService, productService, orderService, shippingService
│   │   ├── hooks/            # useAuth, useCart, useDebounce
│   │   ├── routes/           # AppRoutes, ProtectedRoute
│   │   ├── utils/            # constants, formatters, mockData
│   │   ├── styles/           # index.css (Tailwind v4 theme)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── package.json
├── backend/
│   ├── config/               # db.js, cloudinary.js
│   ├── controllers/          # auth, product, order, admin
│   ├── models/               # User, Product, Order
│   ├── routes/               # auth, product, order, shipping, admin
│   ├── middleware/           # auth, error, upload
│   ├── services/             # shippingService.js
│   ├── validators/           # authValidator, productValidator
│   ├── utils/                # generateToken, ApiError
│   ├── uploads/
│   ├── app.js
│   ├── server.js
│   ├── .env
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### 1. Frontend (Tailwind CSS Storefront + Admin Console)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.
> The frontend includes a built-in realistic HVAC sample catalogue & demo role switcher (`Trade Buyer` / `Admin Staff`) so you can inspect every page, trade pricing tier, cart drawer, checkout, and admin workflow immediately even before starting MongoDB.

### 2. Backend (REST API)
```bash
cd backend
npm install
# Ensure MongoDB is running and update backend/.env if needed
npm run dev
```
Health check: `http://localhost:5000/api/health`

## Core API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/products`, `GET /api/products/categories`, `GET /api/products/:id`
- `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` *(Admin)*
- `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders`, `PATCH /api/orders/:id/status`
- `GET /api/shipping/methods`, `POST /api/shipping/quote`, `GET /api/shipping/track/:trackingNumber`
- `GET /api/admin/stats`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/trade-status` *(Admin)*
"# Airvault" 
