# Task Management System - Setup and Usage Guide

## 📋 Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Configuration](#configuration)
5. [Database Setup](#database-setup)
6. [Running the Application](#running-the-application)
7. [Usage Guide](#usage-guide)
8. [Troubleshooting](#troubleshooting)
9. [Default Credentials](#default-credentials)

---

## 🎯 Overview

This is a full-stack Task Management System built with:
- **Frontend**: React + Material-UI + Vite
- **Backend**: Node.js + Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)

### Key Features
- ✅ User Authentication (Login/Register)
- ✅ Project Management
- ✅ Task Management with Status Tracking
- ✅ Issue Tracking
- ✅ Real-time Notifications
- ✅ Role-Based Access Control (Admin/Member)
- ✅ Dashboard with Overview

---

## 📋 Prerequisites

Before starting, ensure you have the following installed:

### Required Software
1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **PostgreSQL** (v12 or higher)
   - Download from: https://www.postgresql.org/download/
   - Verify installation: `psql --version`

3. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

4. **Git** (optional, for cloning)
   - Download from: https://git-scm.com/

### Required Knowledge
- Basic command line usage
- Understanding of environment variables
- Basic PostgreSQL knowledge

---

## 🛠️ Installation

### Step 1: Navigate to Project Directory

```bash
cd task-management-system-
```

### Step 2: Backend Installation

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

This will install all required packages including:
- express
- pg (PostgreSQL client)
- bcrypt (password hashing)
- jsonwebtoken (JWT authentication)
- cors
- dotenv

### Step 3: Frontend Installation

1. Open a **new terminal window** (keep backend terminal open)

2. Navigate to frontend folder:
```bash
cd frontend
```

3. Install dependencies:
```bash
npm install
```

This will install all required packages including:
- react
- react-router-dom
- @mui/material (Material-UI)
- axios
- @emotion/react

---

## ⚙️ Configuration

### Backend Configuration

1. **Create `.env` file** in the `backend` directory:
```bash
cd backend
touch .env
```

2. **Add the following environment variables** to `.env`:

```env
# Database Configuration
DB_USER=postgres
DB_NAME=internshipsphere
DB_HOST=localhost
DB_PASSWORD=your_postgres_password
DB_PORT=5432

# JWT Secret (use a strong random string, minimum 32 characters)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random_minimum_32_chars

# Server Port
PORT=5500
```

**Important Notes:**
- Replace `your_postgres_password` with your actual PostgreSQL password
- Replace `your_super_secret_jwt_key_here...` with a strong random string
- Keep this file secure and never commit it to version control

### Frontend Configuration

The frontend is pre-configured to connect to `http://localhost:5500`. 

If you need to change the API URL, edit `frontend/src/utils/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5500'; // Change if needed
```

---

## 🗄️ Database Setup

### Step 1: Create PostgreSQL Database

1. Open PostgreSQL (pgAdmin or command line)

2. Create a new database:
```sql
CREATE DATABASE internshipsphere;
```

### Step 2: Create Database Tables

You have two options:

#### Option A: Using SQL Scripts (Recommended)

Run the following SQL commands in pgAdmin or psql:

```sql
-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'member',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects Table
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tasks Table
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    assigned_to INTEGER REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'todo',
    priority VARCHAR(50) DEFAULT 'normal',
    deadline DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Issues Table
CREATE TABLE issues (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Notifications Table
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    message TEXT NOT NULL,
    read_status BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Option B: Using Prisma (Alternative)

```bash
cd backend
npx prisma migrate dev
```

### Step 3: Create Admin User (Optional)

You can create an admin user directly in the database:

```sql
-- First, generate a password hash using the utility script
-- Then insert:
INSERT INTO users (name, email, password, role)
VALUES ('Admin User', 'admin@taskmanager.com', '$2b$10$...', 'admin');
```

Or use the provided utility script:
```bash
cd backend
node utils/createAdminUser.js
```

---

## 🚀 Running the Application

### Step 1: Start Backend Server

1. Open a terminal
2. Navigate to backend:
```bash
cd task-management-system-/backend
```

3. Start the server:
```bash
node app.js
```

**Expected Output:**
```
start database connection
Server is running on http://0.0.0.0:5500
```

**Keep this terminal open!**

### Step 2: Start Frontend Development Server

1. Open a **new terminal window**
2. Navigate to frontend:
```bash
cd task-management-system-/frontend
```

3. Start the development server:
```bash
npm run dev
```

**Expected Output:**
```
VITE v6.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Step 3: Access the Application

1. Open your web browser
2. Navigate to: `http://localhost:5173`
3. You should see the login page

---

## 📖 Usage Guide

### 1. User Registration

1. Click on **"Sign up"** link on the login page
2. Fill in the registration form:
   - Name
   - Email
   - Password (minimum 8 characters)
3. Click **"SIGN UP"**
4. You'll be redirected to the login page

### 2. User Login

1. Enter your email and password
2. Click **"LOGIN"**
3. You'll be redirected to the Dashboard

### 3. Dashboard

The dashboard shows:
- **Overview Statistics**: Total projects, tasks, issues
- **My Tasks**: Tasks assigned to you
- **Recent Projects**: Latest projects
- **Notifications**: Unread notifications

### 4. Creating a Project

1. Navigate to **"Projects"** from the sidebar
2. Click **"Create Project"** button
3. Fill in:
   - Project Name
   - Description (optional)
4. Click **"Create"**
5. Project will appear in the projects list

### 5. Managing Tasks

#### Creating a Task

1. Open a project (click on project name)
2. Click **"Add Task"** button
3. Fill in task details:
   - Title (required)
   - Description (optional)
   - Assign to (select user)
   - Priority (Low/Normal/High)
   - Deadline (optional)
4. Click **"Create Task"**
5. Task appears in the project

#### Updating Task Status

1. Open a task (click on task title)
2. Change status using the dropdown:
   - **Todo**: Not started
   - **Doing**: In progress
   - **Done**: Completed
3. Click **"Update Task"**

#### Assigning Tasks

1. Open a task
2. Select a user from **"Assign To"** dropdown
3. Click **"Update Task"**
4. The assigned user will receive a notification

### 6. Managing Issues

#### Creating an Issue

1. Navigate to **"Issues"** from the sidebar
2. Click **"Create Issue"** button
3. Select a project
4. Fill in:
   - Title
   - Description
5. Click **"Create Issue"**

#### Updating Issue Status

1. Open an issue
2. Change status:
   - **Open**: New issue
   - **In Progress**: Being worked on
   - **Resolved**: Fixed
   - **Closed**: Completed
3. Click **"Update Issue"**

### 7. Notifications

1. Navigate to **"Notifications"** from the sidebar
2. View all notifications
3. Click on a notification to mark as read
4. Click **"Mark All as Read"** to clear all

### 8. Admin Panel (Admin Only)

1. Navigate to **"Admin"** from the sidebar
2. View all users
3. Delete users (if needed)

### 9. Profile

1. Navigate to **"Profile"** from the sidebar
2. View your account information

---

## 🔑 Default Credentials

After setup, you can use these default admin credentials:

**Email:** `admin@taskmanager.com`  
**Password:** `admin1234`

Or:

**Email:** `admin@gmail.com`  
**Password:** `admin1234`

> **Note:** These credentials are set up using the utility scripts. If you haven't run them, you'll need to register a new user or create an admin user manually.

---

## 🐛 Troubleshooting

### Backend Issues

#### Problem: "Cannot connect to database"
**Solution:**
1. Verify PostgreSQL is running
2. Check database credentials in `.env`
3. Ensure database exists: `CREATE DATABASE internshipsphere;`
4. Verify database connection:
```bash
psql -U postgres -d internshipsphere
```

#### Problem: "Port 5500 already in use"
**Solution:**
1. Find process using port 5500:
```bash
# Windows
netstat -ano | findstr :5500

# Linux/Mac
lsof -i :5500
```
2. Kill the process or change PORT in `.env`

#### Problem: "JWT_SECRET is not defined"
**Solution:**
1. Ensure `.env` file exists in `backend` directory
2. Add `JWT_SECRET=your_secret_key_here` to `.env`
3. Restart the server

### Frontend Issues

#### Problem: "Cannot connect to API"
**Solution:**
1. Verify backend is running on port 5500
2. Check browser console for CORS errors
3. Verify API URL in `frontend/src/utils/api.js`
4. Check backend terminal for errors

#### Problem: "Login redirects back to login page"
**Solution:**
1. Check browser console for errors
2. Verify JWT_SECRET matches in backend
3. Clear browser localStorage:
```javascript
// In browser console
localStorage.clear()
```
4. Try logging in again

#### Problem: "Module not found" errors
**Solution:**
1. Delete `node_modules` folder
2. Delete `package-lock.json`
3. Run `npm install` again

### Database Issues

#### Problem: "Table does not exist"
**Solution:**
1. Run the SQL scripts to create tables (see Database Setup)
2. Or use Prisma migrations: `npx prisma migrate dev`

#### Problem: "Password authentication failed"
**Solution:**
1. Verify PostgreSQL password in `.env`
2. Check PostgreSQL is running
3. Verify user has access to database

---

## 📝 Additional Utilities

### Password Management Scripts

Located in `backend/utils/`:

1. **hashPassword.js** - Generate password hash
```bash
node utils/hashPassword.js
```

2. **testPassword.js** - Test if password matches hash
```bash
node utils/testPassword.js
```

3. **updateUserPassword.js** - Update user password
```bash
node utils/updateUserPassword.js
```

4. **createAdminUser.js** - Create/update admin user
```bash
node utils/createAdminUser.js
```

---

## 🎯 Quick Start Checklist

- [ ] Node.js installed
- [ ] PostgreSQL installed and running
- [ ] Database created (`internshipsphere`)
- [ ] Tables created (users, projects, tasks, issues, notifications)
- [ ] Backend `.env` file configured
- [ ] Backend dependencies installed (`npm install`)
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Backend server running (`node app.js`)
- [ ] Frontend server running (`npm run dev`)
- [ ] Application accessible at `http://localhost:5173`

---

## 📞 Support

If you encounter issues:
1. Check the Troubleshooting section
2. Review browser console for errors
3. Check backend terminal for server errors
4. Verify all prerequisites are installed
5. Ensure database is properly configured

---

## 📄 License

This project is for educational purposes.

---

**Happy Task Managing! 🚀**

