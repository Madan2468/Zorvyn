# Finance Data Processing and Access Control Backend

A secure, scalable RESTful backend for a Finance Dashboard. Built using **Node.js, Express, TypeScript, and MongoDB Atlas (via Mongoose)**.

## Features & Core Requirements Met

1. **User and Role Management:**
   - Registers users with hashed passwords (`bcrypt`).
   - Supports 3 roles: `Viewer`, `Analyst`, `Admin`.
   - Admin-only routes for user activation, deactivation, and role assignment.
2. **Financial Records Management:**
   - Full CRUD APIs for income and expense transactions.
   - Paginates and filters by `type`, `category`, and `date` range.
3. **Dashboard Summary APIs:**
   - Uses MongoDB Aggregation pipelines for peak performance.
   - Calculates Total Income, Total Expenses, Net Balance, Category-wise totals, and Recent Activity.
4. **Access Control Logic:**
   - JWT-based Authentication protects all internal routes.
   - Custom `restrictTo` RBAC middleware dynamically enforces access parameters (e.g., Admins can create records, Analysts can read them, Viewers cannot access raw lists but can see summaries).
5. **Validation and Error Handling:**
   - Type-safe, strict request validation using **Zod**.
   - Global Error Handler gracefully manages application errors, returning consistent JSON structures and correct status codes (e.g., 400 for bad input, 401 for unauthorized, 403 for forbidden, 404 for not found).
6. **Data Persistence:**
   - Utilizes Mongoose ODM over **MongoDB Atlas**. Fully typed TS interface.

## Tech Stack
- **Node.js + Express** (Backend framework)
- **TypeScript** (Static typing)
- **MongoDB + Mongoose** (Database & ODM)
- **JSON Web Token (JWT)** (Authentication)
- **Bcrypt** (Password hashing)
- **Zod** (Schema validation)

## Getting Started

### 1. Installation

```bash
git clone <repository-url>
cd BACKEND-ZORVYN
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory and add the following:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/finance_dashboard?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
```
*(Note: Replace `MONGO_URI` with your own MongoDB Atlas connection string).*

### 3. Database Seeding

To quickly test the APIs, use the included seed script which clears the DB and bootstraps an Admin, an Analyst, a Viewer, and some mock financial data.

```bash
npx tsx seed.ts
```

This will create:
- **Admin**: `admin@example.com` / `admin123`
- **Analyst**: `analyst@example.com` / `analyst123`
- **Viewer**: `viewer@example.com` / `viewer123`

### 4. Running the Server

Start the development server using `tsx`:

```bash
npx tsx src/server.ts
```
*(The server will run on `http://localhost:5000`)*

## API Documentation

### **Auth Routes**
- `POST /api/auth/login`: Issue JWT token.
  *(Body: { "email": "admin@example.com", "password": "admin123" })*

### **User Routes (Admin Only)**
- `GET /api/users`: List all users.
- `POST /api/users`: Create a new user (assign roles).
- `PUT /api/users/:id`: Change a user's role or `isActive` status.

### **Financial Records Routes**
- `GET /api/records`: Fetch records. Supports pagination and filters (`?type=INCOME&limit=10`). *(Admin & Analyst)*
- `POST /api/records`: Create a new record. *(Admin Only)*
  *(Body: { "amount": 1000, "type": "INCOME", "category": "Salary", "date": "2026-03-01T00:00:00.000Z" })*
- `PUT /api/records/:id`: Update an existing record. *(Admin Only)*
- `DELETE /api/records/:id`: Delete a record. *(Admin Only)*

### **Dashboard Summary Route**
- `GET /api/summary`: Get totals, category splits, and recent records. *(Viewer, Analyst & Admin)*

## Tradeoffs & Assumptions
- **Pagination**: Implemented skip-limit pagination for simplicity. For massive datasets at planetary scales, cursor-based pagination would be better.
- **Seeding Users**: Built a single `POST /api/auth/login` and left user creation entirely up to Admins making requests to `/api/users`. The initial admin must be bootstrapped via `seed.ts` or database direct access. This models an internal business tool scenario accurately.
