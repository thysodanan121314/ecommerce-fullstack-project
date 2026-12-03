# E-commerce Full-Stack Web Application

A full-stack E-commerce web application developed to provide a modern online shopping experience for customers and an efficient management system for administrators.

The project includes a customer-facing website, an admin dashboard, and a RESTful API built with modern web technologies.

## 🚀 Technologies Used

### Frontend
- Next.js
- React.js
- TypeScript
- Tailwind CSS

### Backend
- Laravel
- PHP
- Laravel Sanctum
- RESTful API

### Database
- PostgreSQL

### Tools & Documentation
- Git & GitHub
- Swagger / OpenAPI
- Postman
- VS Code

## ✨ Features

### Customer Features
- User Registration and Login
- Secure Authentication
- Browse Products
- Search Products
- Filter Products by Category
- View Product Details
- Shopping Cart Management
- Checkout and Place Orders
- View Order History

### Admin Features
- Admin Authentication and Authorization
- Admin Dashboard
- Product Management (CRUD)
- Category Management (CRUD)
- Order Management
- Customer Management

## 📁 Project Structure

```text
ecommerce-fullstack-project/
│
├── frontend/              # Next.js frontend application
│
├── backend/               # Laravel REST API
│
├── documentation/
│   ├── swagger/           # API documentation
│   ├── postman/           # Postman collections
│   └── uml/               # UML diagrams
│
├── README.md
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/ecommerce-fullstack-project.git

cd ecommerce-fullstack-project
```

### 2. Setup Backend (Laravel)

```bash
cd backend

composer install

cp .env.example .env

php artisan key:generate
```

Configure your database settings in the `.env` file, then run:

```bash
php artisan migrate

php artisan serve
```

Backend API will run at:

```text
http://127.0.0.1:8000
```

### 3. Setup Frontend (Next.js)

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env.local` file and configure:

```env
LARAVEL_API_URL=http://127.0.0.1:8000/api
```

Start the development server:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:3000
```

## 📚 API Documentation

API documentation is provided using Swagger / OpenAPI.

Postman collections are included in the `documentation/postman/` directory for testing API endpoints.


## 🔐 Security

- Laravel Sanctum authentication
- Role-based authorization (Admin and Customer)
- HttpOnly cookie-based authentication through Next.js Route Handlers
- Protected customer and admin pages
- Backend API authorization

## 🎯 Project Goals

- Practice full-stack web application development.
- Understand frontend and backend integration.
- Learn RESTful API development and consumption.
- Implement authentication and role-based authorization.
- Practice database design and management.
- Apply Git and GitHub version control.

## 👨‍💻 Developer

**Full-Stack E-commerce Project**

Built as a practical learning project to improve full-stack development skills using Next.js and Laravel.

---

⭐ If you find this project useful, feel free to explore the source code and documentation.
## 📚 API Documentation

This project provides API documentation and testing resources to help developers understand and test the backend RESTful API.

### Swagger / OpenAPI

The API documentation is available in:

`documentation/swagger/`

- `openapi.json` - OpenAPI specification.
- `swagger-documentation.pdf` - API documentation in PDF format (if available).

### Postman Collection

The Postman collection is available in:

`documentation/postman/`

To test the API:

1. Open Postman.
2. Import `ecommerce-api-collection.json`.
3. Configure the API base URL.
4. Login to obtain an authentication token when required.
5. Test the available API endpoints.

**Base API URL (Local Development):**

`http://127.0.0.1:8000/api`
