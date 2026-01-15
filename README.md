# Roxiler Rating Platform

A full-stack web application that allows users to submit ratings for stores. The platform includes role-based access control for System Administrators, Store Owners, and Normal Users.

## Features

-   **Role-Based Access Control (RBAC)**:
    -   **Admin**: Manage users, stores, and view platform statistics. Filter and sort data.
    -   **Store Owner**: View their store's ratings and statistics.
    -   **User**: Search for stores, submit ratings, and view their own ratings.
-   **Authentication**: Secure Signup/Login with JWT and Password Hashing (Bcrypt).
-   **Validation**: Robust input validation using Zod.
-   **Dashboard**: Interactive dashboards for all roles with sorting and filtering.
-   **Password Management**: Secure password change functionality for all users.
-   **Responsive Design**: Modern, unmatched UI/UX using CSS variables and flexbox/grid.

## Tech Stack

-   **Backend**: Node.js, Express.js, Prisma ORM, SQLite (Dev) / PostgreSQL (Prod), Zod.
-   **Frontend**: React.js, Vite, Axios, React Router DOM.
-   **Styling**: Vanilla CSS (Modern Design System).

## Prerequisites

-   Node.js (v16 or higher)
-   npm (v7 or higher)

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd roxiler-rating-platform
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_super_secret_key"
PORT=5000
```

Run Database Migrations & Seed Data:
```bash
npx prisma migrate dev --name init
npm run seed  # Populates Admin, Stores, and Owners
```

Start the Server:
```bash
npm run dev
```
The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
```

Start the React App:
```bash
npm run dev
```
The frontend will run on `http://localhost:5173`.

## Default Credentials (from Seed)

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@test.com` | `Password@123` |
| **Store Owner** | `owner1@test.com` | `Password@123` |
| **User** | `user1@test.com` | `Password@123` |

## API Documentation

-   `POST /auth/register`: Register a new user.
-   `POST /auth/login`: Login and receive JWT.
-   `POST /auth/change-password`: Update password.
-   `GET /admin/dashboard`: Get system stats (Admin only).
-   `GET /store`: Get all stores (User only).
-   `POST /rating`: Submit a rating (User only).

## License
MIT
