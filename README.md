# Task Management System

A full-stack project management application built with React (frontend) and Node.js/Express (backend) with PostgreSQL database. This system allows users to manage projects, tasks, issues, and receive notifications.

## 📚 Documentation

- **[Setup and Usage Guide](./SETUP_AND_USAGE.md)** - Complete setup instructions and usage guide
- **[Demo Video Script](./DEMO_VIDEO_SCRIPT.md)** - Step-by-step script for creating a demo video

## 🚀 Features

- **User Authentication**: Secure login/registration with JWT tokens
- **Project Management**: Create, view, update, and delete projects
- **Task Management**: Create tasks, assign to users, track status (Todo/Doing/Done)
- **Issue Tracking**: Report and manage issues within projects
- **Notifications**: Real-time notifications for task assignments and updates
- **Role-Based Access**: Admin and Member roles with different permissions
- **Dashboard**: Overview of tasks, projects, and notifications

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn**

## 🛠️ Quick Start

For detailed setup instructions, see **[SETUP_AND_USAGE.md](./SETUP_AND_USAGE.md)**

### Quick Setup Steps:

1. **Install Dependencies:**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend (in new terminal)
   cd frontend
   npm install
   ```

2. **Configure Environment:**
   - Create `.env` file in `backend` directory
   - Add database credentials and JWT_SECRET

3. **Setup Database:**
   - Create PostgreSQL database
   - Run SQL scripts to create tables

4. **Start Servers:**
   ```bash
   # Backend
   cd backend
   node app.js
   
   # Frontend (in new terminal)
   cd frontend
   npm run dev
   ```

5. **Access Application:**
   - Open browser to `http://localhost:5173`

### Detailed Setup Instructions

See **[SETUP_AND_USAGE.md](./SETUP_AND_USAGE.md)** for complete setup guide.

### Backend Setup (Detailed)

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `backend` directory:
```bash
touch .env
```

4. Add the following environment variables to `.env`:
```env
# Database Configuration
DB_USER=your_postgres_username
DB_NAME=your_database_name
DB_HOST=localhost
DB_PASSWORD=your_postgres_password
DB_PORT=5432

# Alternative: Use DATABASE_URL (PostgreSQL connection string)
# DATABASE_URL=postgresql://username:password@localhost:5432/database_name

# JWT Secret (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random

# Server Port (optional, defaults to 5500)
PORT=5500
```

5. Create your PostgreSQL database:
```sql
CREATE DATABASE your_database_name;
```

6. Set up the database tables. You can use the Prisma schema or create tables manually based on `backend/prisma/schema.prisma`:
   - Users table
   - Projects table
   - Tasks table
   - Issues table
   - Notifications table

   Or use Prisma migrations:
```bash
npx prisma migrate dev
```

7. Start the backend server:
```bash
node app.js
```

The backend server will run on `http://localhost:5500`

### 3. Frontend Setup

1. Navigate to the frontend directory (in a new terminal):
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update the API base URL in `frontend/src/utils/api.js` if needed (defaults to `http://localhost:5500`)

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or the next available port)

## 📁 Project Structure

```
internshipSphereTest/
├── backend/
│   ├── controller/          # Route controllers
│   │   ├── userController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   ├── issueController.js
│   │   └── notificationController.js
│   ├── routes/              # API routes
│   │   ├── userRoutes.js
│   │   ├── projectRoute.js
│   │   ├── taskRoute.js
│   │   ├── issueRoute.js
│   │   └── notificationRoute.js
│   ├── middleware/           # Auth middleware
│   ├── db/                   # Database configuration
│   ├── prisma/              # Prisma schema
│   ├── app.js               # Express app entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context (Auth)
│   │   ├── utils/           # Utilities (API client)
│   │   └── App.jsx          # Main app component
│   └── package.json
└── README.md
```

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/users/register` | Register new user | No |
| POST | `/api/users/login` | Login user | No |
| GET | `/api/users/check` | Verify token | Yes |
| GET | `/api/users/getAllUserNamesAndProfessions` | Get all users | Yes |

### Projects

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/project` | Get all projects | Yes |
| GET | `/project/:id` | Get project by ID | Yes |
| POST | `/project` | Create project | Yes |
| PUT | `/project/:id` | Update project | Yes (Creator/Admin) |
| DELETE | `/project/:id` | Delete project | Yes (Creator/Admin) |

### Tasks

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/tasks/create` | Create task | Yes |
| GET | `/tasks/my-tasks` | Get user's tasks | Yes |
| GET | `/tasks/project/:projectId` | Get tasks by project | Yes |
| GET | `/tasks/:taskId` | Get task by ID | Yes |
| PUT | `/tasks/update/:taskId` | Update task | Yes |
| PUT | `/tasks/assign/:taskId` | Assign task to user | Yes (Creator/Admin) |
| DELETE | `/tasks/:taskId` | Delete task | Yes (Creator/Admin) |

### Issues

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/issues/create` | Create issue | Yes |
| GET | `/issues/all` | Get all issues | Yes |
| GET | `/issues/project/:projectId` | Get issues by project | Yes |
| PUT | `/issues/update/:id` | Update issue | Yes (Creator/Admin) |

### Notifications

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/notifications` | Get user notifications | Yes |
| GET | `/notifications/unread-count` | Get unread count | Yes |
| PUT | `/notifications/read/:id` | Mark notification as read | Yes |
| PUT | `/notifications/read-all` | Mark all as read | Yes |

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

The token is automatically included in requests after login.

## 👥 User Roles

### Admin
- Full access to all features
- Can delete any project/task
- Can manage users (view/delete)
- Can update any issue

### Member
- Can create projects
- Can create tasks and issues
- Can only delete own projects
- Can view assigned tasks

## 🎨 Frontend Routes

| Route | Page | Description |
|-------|------|-------------|
| `/login` | Login | User login page |
| `/signup` | Signup | User registration |
| `/dashboard` | Dashboard | Overview of tasks, projects, notifications |
| `/projects` | Projects | List all projects |
| `/projects/:id` | Project Details | View project with tasks and issues |
| `/tasks/:id` | Task Details | View/edit individual task |
| `/issues` | Issues | List all issues |
| `/notifications` | Notifications | View and manage notifications |
| `/profile` | Profile | User profile page |
| `/admin` | Admin Panel | User management (Admin only) |

## 🧪 Testing the Application

1. **Start Backend**: 
   ```bash
   cd backend
   node app.js
   ```

2. **Start Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access Application**:
   - Open browser to `http://localhost:5173`
   - Register a new user or login
   - Create a project
   - Add tasks and issues
   - Test notifications

## 📝 Environment Variables Summary

### Backend `.env` file:

```env
# Database
DB_USER=postgres
DB_NAME=internshipsphere
DB_HOST=localhost
DB_PASSWORD=your_password
DB_PORT=5432

# JWT
JWT_SECRET=your_secret_key_minimum_32_characters

# Server
PORT=5500
```

## 🐛 Troubleshooting

### Backend Issues

1. **Database Connection Error**:
   - Verify PostgreSQL is running
   - Check database credentials in `.env`
   - Ensure database exists

2. **Port Already in Use**:
   - Change `PORT` in `.env` or `app.js`
   - Kill process using port 5500

3. **JWT Errors**:
   - Ensure `JWT_SECRET` is set in `.env`
   - Clear browser localStorage and login again

### Frontend Issues

1. **API Connection Error**:
   - Verify backend is running on port 5500
   - Check CORS settings in backend
   - Verify API base URL in `frontend/src/utils/api.js`

2. **Build Errors**:
   - Delete `node_modules` and reinstall
   - Clear npm cache: `npm cache clean --force`

## 📦 Dependencies

### Backend
- express - Web framework
- pg - PostgreSQL client
- bcrypt - Password hashing
- jsonwebtoken - JWT authentication
- cors - Cross-origin resource sharing
- dotenv - Environment variables

### Frontend
- react - UI library
- react-router-dom - Routing
- @mui/material - Material-UI components
- axios - HTTP client
- @emotion/react - CSS-in-JS

## 🚀 Deployment

### Backend Deployment
1. Set environment variables on hosting platform
2. Ensure PostgreSQL database is accessible
3. Run migrations if using Prisma
4. Start server with `node app.js` or use PM2

### Frontend Deployment
1. Build production version:
   ```bash
   npm run build
   ```
2. Deploy `dist` folder to hosting service (Vercel, Netlify, etc.)
3. Update API base URL to production backend URL

## 📸 Screenshots

*Add screenshots of:*
- Login page
- Dashboard
- Projects page
- Tasks (Kanban board)
- Issues page
- Notifications page

## 👨‍💻 Development

### Adding New Features

1. **Backend**: Add controller → Add route → Update `app.js`
2. **Frontend**: Create component → Add route in `App.jsx` → Connect to API

### Code Style
- Backend: Follow Express.js conventions
- Frontend: Follow React best practices
- Use consistent naming conventions

## 📄 License

This project is for educational purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📧 Support

For issues or questions, please open an issue on the repository.

---

**Built with ❤️ using React, Node.js, and PostgreSQL**

