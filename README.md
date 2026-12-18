# Mini Inventory & Order Management System

A full-stack **MERN Inventory & Order Management System** built using MongoDB, Express.js, React.js, and Node.js.

The application provides secure authentication, role-based access control, product and inventory management, shopping cart functionality, order placement, and complete order lifecycle management.

## 🚀 Live Demo

**Live Application:** https://inventory-management-exam.netlify.app/

**GitHub Repository:** https://github.com/chavdaamit/Inventory-Management-System

---

## ✨ Key Features

### 🔐 Authentication & Authorization
- Customer registration and login.
- JWT-based authentication with 1-day token expiry.
- Password hashing using bcryptjs.
- Role-based access control (Admin and Customer).
- Protected frontend routes.
- Automatic redirection based on user roles.

### 👨‍💼 Admin Dashboard
- Dashboard with total products and available stock.
- Add, edit, and delete products.
- Manage product categories, prices, and stock quantities.
- View all customer orders.
- View customer information and order details.
- Update order statuses:
  - Pending
  - Processing
  - Completed
  - Cancelled
- Automatically restore inventory when an order is cancelled.

### 🛒 Customer Dashboard
- Browse available products.
- Search products by name.
- View product availability.
- Add products to the shopping cart.
- Increase or decrease product quantities.
- Remove products and clear the cart.
- View real-time cart totals.
- Place orders with multiple products.
- View personal order history and order status.

### 📦 Inventory & Order Management
- Server-side price calculation.
- Stock availability validation.
- Atomic stock deduction per product.
- Prevention of overselling.
- Stock restoration if multi-product order processing fails.
- Automatic stock restoration on order cancellation.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite 8 |
| Routing | React Router v7 |
| UI | React-Bootstrap, Bootstrap 5 |
| HTTP Client | Axios |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JWT, bcryptjs |
| Security | express-rate-limit, CORS |
| Configuration | dotenv |

---

## 📁 Project Structure

```text
Inventory/
│
├── Backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   └── orderController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── HttpError.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   └── orderRoutes.js
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── Frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   │
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   └── AdminDashboard.jsx
    │   │   ├── auth/
    │   │   │   ├── Login.jsx
    │   │   │   └── Register.jsx
    │   │   └── customer/
    │   │       └── CustomerDashboard.jsx
    │   │
    │   ├── routes/
    │   │   ├── MainRoutes.jsx
    │   │   └── ProtectedRoute.jsx
    │   │
    │   ├── services/
    │   │   └── AxiosInstance.jsx
    │   │
    │   ├── App.jsx
    │   └── main.jsx
    │
    ├── .env
    ├── index.html
    └── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js v18 or higher
- npm
- MongoDB Atlas or local MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/chavdaamit/Inventory-Management-System.git

cd Inventory-Management-System
```

### 2. Backend Setup

```bash
cd Backend

npm install
```

Create a `.env` file inside the Backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend

npm install
```

Create a `.env` file inside the Frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local application in your browser using the URL displayed by Vite.

---

## 👤 Creating an Admin Account

For security, public registration automatically assigns the Customer role.

To create an Admin account:

1. Register through the application.
2. Open MongoDB Compass.
3. Select the database and `users` collection.
4. Find the registered user.
5. Change the role field from `Customer` to `Admin`.

Example MongoDB query:

```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "Admin" } }
)
```

---

## 🌐 Frontend Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Role-based redirection |
| `/login` | Public | User login |
| `/register` | Public | Customer registration |
| `/admin` | Admin | Admin dashboard |
| `/customer` | Customer | Customer dashboard |

---

## 🔌 API Documentation

All protected API endpoints require:

```http
Authorization: Bearer <token>
```

### Authentication APIs

Base URL: `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register customer |
| POST | `/login` | User login |

### Product APIs

Base URL: `/api/products`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Public | Get all products |
| POST | `/` | Admin | Add product |
| PUT | `/:id` | Admin | Update product |
| DELETE | `/:id` | Admin | Delete product |

### Order APIs

Base URL: `/api/orders`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Authenticated | Place order |
| GET | `/my` | Authenticated | Get personal orders |
| GET | `/` | Admin | Get all orders |
| PATCH | `/:id/status` | Admin | Update order status |

---

## 🗄️ Database Models

### User Model
- name
- email
- password
- role
- timestamps

### Product Model
- name
- category
- price
- stock
- timestamps

### Order Model
- userId
- products
- productId
- quantity
- price
- totalAmount
- status
- timestamps

---

## 🔒 Security & Business Logic

- **JWT Authentication:** Secure API access using JSON Web Tokens.
- **Password Security:** Passwords are hashed using bcryptjs.
- **Role-Based Authorization:** Separate Admin and Customer permissions.
- **Server-Side Pricing:** Order totals are calculated using database product prices.
- **Stock Validation:** Checks available inventory before processing orders.
- **Atomic Stock Updates:** Uses MongoDB conditional updates with `$gte` and `$inc` to prevent overselling.
- **Rollback Handling:** Restores previously deducted stock if an item in a multi-product order cannot be processed.
- **Order Cancellation:** Automatically restores inventory when an order is cancelled.
- **Rate Limiting:** Limits API requests to 100 requests per 15 minutes per IP.
- **Error Handling:** Centralized error handling and appropriate HTTP status codes.

---

## 👨‍💻 Developer

**Amit Chavda**

Full Stack Developer | MERN Stack Developer

- GitHub: https://github.com/chavdaamit
- LinkedIn: https://www.linkedin.com/in/amit1201/

---

## 🎯 Project Objective

The objective of this project is to develop a practical inventory and order management solution while implementing real-world MERN stack concepts such as authentication, authorization, CRUD operations, inventory validation, shopping cart functionality, and order management.

**Built with React.js, Node.js, Express.js, and MongoDB.**
