# Mini Inventory & Order Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) Inventory and Order Management System featuring role-based access control (`Admin` and `Customer`), JWT authentication, atomic stock validation and deduction, shopping cart checkout, and order lifecycle management.

---

Live Url:- inventory-management-exam.netlify.app

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Environment Configuration](#environment-configuration)
- [Getting Started](#getting-started)
- [Creating an Admin Account](#creating-an-admin-account)
- [Frontend Routes](#frontend-routes)
- [API Reference](#api-reference)
- [Database Schemas](#database-schemas)
- [Business Logic & Security](#business-logic--security)

---

## Features

### Authentication & Role-Based Access
- Customer registration (`POST /api/auth/register`) and user login (`POST /api/auth/login`) with JWT tokens (`1d` expiry).
- Password hashing using `bcryptjs` (10 salt rounds).
- Protected frontend routes (`ProtectedRoute`) that redirect unauthenticated users to `/login` and enforce role isolation between `/admin` and `/customer`.

### Admin Dashboard (`/admin`)
- **Inventory Summary:** Live cards displaying **Total Products** and **Total Available Stock**.
- **Product Management:** Add new products (`name`, `category`, `price`, `stock`), edit existing product details, and delete products with confirmation.
- **Order Management:** View all customer orders (customer info, ordered items, total amount, status badge) and update order status (`Pending`, `Processing`, `Completed`, `Cancelled`). Cancelling an order automatically restores product stock.

### Customer Dashboard (`/customer`)
- **Product Catalog & Search:** Browse available products with real-time case-insensitive **Search Products by Name** and stock indicators.
- **Shopping Cart:** Add products with validated quantities, adjust item quantities (`+`/`-`) within available stock, remove items, clear cart, and view live cart total.
- **Order Placement & History:** Place multi-item orders from the cart and view personal order history (`My Orders`) with item breakdown, total amount, status badges, and order date.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router v7, React-Bootstrap, Bootstrap 5, Axios |
| **Backend** | Node.js (ESM), Express 5, `express-rate-limit`, `cors`, `dotenv` |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB with Mongoose 9 |

---

## Project Structure

```text
Inventory/
├── Backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection helper
│   ├── controllers/
│   │   ├── authController.js       # Register & login handlers
│   │   ├── orderController.js      # Place order, my orders, admin orders & status updates
│   │   └── productController.js    # Product CRUD handlers
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification & Admin role guard
│   │   └── HttpError.js            # Custom HTTP error class
│   ├── models/
│   │   ├── Order.js                # Order Mongoose schema
│   │   ├── Product.js              # Product Mongoose schema
│   │   └── User.js                 # User Mongoose schema
│   ├── routes/
│   │   ├── authRoutes.js           # /api/auth routes
│   │   ├── orderRoutes.js          # /api/orders routes
│   │   └── productRoutes.js        # /api/products routes
│   ├── package.json
│   └── server.js                   # Express app entry point
└── Frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx     # Auth state, login, register, logout
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   └── AdminDashboard.jsx
    │   │   ├── auth/
    │   │   │   ├── Login.jsx
    │   │   │   └── Register.jsx
    │   │   └── customer/
    │   │       └── CustomerDashboard.jsx
    │   ├── routes/
    │   │   ├── MainRoutes.jsx      # Application route definitions
    │   │   └── ProtectedRoute.jsx  # Role-based route guard
    │   ├── services/
    │   │   └── AxiosInstance.jsx   # Axios client & Bearer token interceptor
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster)

---

## Environment Configuration

### Backend (`Backend/.env`)

Create a `.env` file inside `Backend/` with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

> `MONGO_URI` and `JWT_SECRET` are required on startup (`Backend/server.js` exits if either is missing).

### Frontend (`Frontend/.env`, optional)

By default, `Frontend/src/services/AxiosInstance.jsx` reads `import.meta.env.VITE_API_URL` and falls back to the deployed Render API URL. To point the frontend at your local backend server, create `Frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Getting Started

### 1. Install Dependencies & Run the Backend

```bash
cd Backend
npm install
npm run dev
```

For production mode:

```bash
npm start
```

The backend API server starts on `http://localhost:5000` (or the configured `PORT`), and `GET /` returns:

```json
{
  "success": true,
  "message": "Inventory Management Server Running"
}
```

### 2. Install Dependencies & Run the Frontend

Open a second terminal:

```bash
cd Frontend
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

---

## Creating an Admin Account

Self-registration (`POST /api/auth/register`) always assigns `"role": "Customer"` for security. To create or promote an Admin user:

1. Register a user normally through `/register` (or `POST /api/auth/register`).
2. Update that user's `role` field in MongoDB (`users` collection) from `"Customer"` to `"Admin"`:

```js
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "Admin" } }
)
```

---

## Frontend Routes

| Path | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Redirects to `/admin`, `/customer`, or `/login` based on auth state and role |
| `/login` | Public | User login page (redirects authenticated users to their dashboard) |
| `/register` | Public | Customer registration page |
| `/admin` | Admin only | Inventory management, stock/product summary, and all-orders status management |
| `/customer` | Customer only | Product search, shopping cart checkout, and personal order history |
| `*` | Fallback | Redirects unknown paths to `/` |

---

## API Reference

All protected endpoints expect an `Authorization: Bearer <token>` header.

### Health Check

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Returns server health status (`200`) |

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Body | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | `201` Created, `400` Validation error, `409` Duplicate email |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` Returns `{ token, user }`, `400` Missing fields, `401` Invalid credentials |

### Product Management (`/api/products`)

| Method | Endpoint | Auth | Body | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | — | `200` Returns `{ success, total, products }` sorted newest first |
| `POST` | `/api/products` | Admin | `{ name, price, stock, category }` | `201` Created, `400` Invalid details, `401`/`403` Unauthorized |
| `PUT` | `/api/products/:id` | Admin | Any of `{ name, price, stock, category }` | `200` Updated, `400` Invalid ID/data, `404` Not found |
| `DELETE` | `/api/products/:id` | Admin | — | `200` Deleted, `400` Invalid ID, `404` Not found |

### Order Management (`/api/orders`)

| Method | Endpoint | Auth | Body | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Authenticated | `{ products: [{ productId, quantity }] }` | `201` Order placed, `400` Invalid ID/qty or insufficient stock |
| `GET` | `/api/orders/my` | Authenticated | — | `200` Customer's orders with populated product names & categories |
| `GET` | `/api/orders` | Admin | — | `200` All orders with populated customer (`name`, `email`) and products |
| `PATCH` | `/api/orders/:id/status` | Admin | `{ status }` (`Pending` \| `Processing` \| `Completed` \| `Cancelled`) | `200` Status updated, `400` Invalid ID/status or locked (`Cancelled`/`Completed`), `404` Not found |

---

## Database Schemas

### `users`
- `_id`: `ObjectId`
- `name`: `String` (required, trimmed)
- `email`: `String` (required, unique, lowercase, trimmed)
- `password`: `String` (required, bcrypt-hashed)
- `role`: `String` (`"Admin"` | `"Customer"`, default `"Customer"`)
- `createdAt`, `updatedAt`: `Date` (via Mongoose `timestamps: true`)

### `products`
- `_id`: `ObjectId`
- `name`: `String` (required, trimmed)
- `price`: `Number` (required, `min: 0`)
- `stock`: `Number` (required, integer, `min: 0`)
- `category`: `String` (required, trimmed)
- `createdAt`, `updatedAt`: `Date` (via Mongoose `timestamps: true`)

### `orders`
- `_id`: `ObjectId`
- `userId`: `ObjectId` (ref `User`, required)
- `products`: Array of `{ productId (ObjectId ref Product), quantity (Number, min 1), price (Number, min 0) }`
- `totalAmount`: `Number` (required, `min: 0`, calculated server-side)
- `status`: `String` (`"Pending"` | `"Processing"` | `"Completed"` | `"Cancelled"`, default `"Pending"`)
- `createdAt`, `updatedAt`: `Date` (via Mongoose `timestamps: true`)

---

## Business Logic & Security

- **Server-Side Pricing & Totals:** `POST /api/orders` ignores any frontend-supplied price or `totalAmount` and calculates totals strictly from database `Product.price` values.
- **Atomic Stock Deduction & Oversell Prevention:** Stock is decremented atomically per product using `Product.findOneAndUpdate({ _id: productId, stock: { $gte: quantity } }, { $inc: { stock: -quantity } })`, with rollback restoration if any item in a multi-product order fails.
- **Stock Restoration on Cancellation:** Transitioning an order to `"Cancelled"` via `PATCH /api/orders/:id/status` automatically restores item stock; `"Cancelled"` and `"Completed"` orders cannot be modified further.
- **Rate Limiting & Error Handling:** Global API rate limiting (`100` requests per `15` minutes per IP via `express-rate-limit`), `404` catch-all route handler, and centralized JSON error middleware.
