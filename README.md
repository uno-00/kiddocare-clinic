# KiddoCare Clinic - Full Stack Application

A comprehensive pediatric clinic management system with patient portal and admin dashboard.

## Features

- **Patient Portal**: Account creation, login, health form submission, appointment booking
- **Admin Dashboard**: Patient management, health submission reviews, appointment scheduling, notifications
- **MongoDB Integration**: Persistent data storage with Mongoose ODM
- **RESTful API**: Express.js backend with comprehensive endpoints

## Tech Stack

### Frontend
- React 19
- Vite
- Modern CSS with gradients and animations

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- CORS enabled

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)

### 1. Install Frontend Dependencies
```bash
npm install
```

### 2. Install Backend Dependencies
```bash
cd server
npm install
```

### 3. Configure MongoDB Connection

Create a `.env` file in the `server` directory:

```env
MONGODB_URI=mongodb://localhost:27017/clinic-system
PORT=5000
```

**For MongoDB Atlas (Cloud):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clinic-system
PORT=5000
```

### 4. Start the Backend Server
```bash
cd server
npm start
# or for development with auto-reload:
npm run dev
```

The server will run on `http://localhost:5000`

### 5. Start the Frontend Development Server
```bash
# From the root directory
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is busy)

## API Endpoints

### Authentication
- `POST /api/auth/admin/login` - Admin login
- `POST /api/auth/patient/login` - Patient login

### Users
- `GET /api/users` - Get all user accounts
- `POST /api/users/signup` - Create new user account

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `GET /api/patients/account/:accountId` - Get patients by account ID
- `POST /api/patients` - Create new patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient
- `POST /api/patients/:id/consultations` - Add consultation
- `POST /api/patients/:id/vaccinations` - Add vaccination

### Appointments
- `GET /api/appointments` - Get all appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id/status` - Update appointment status
- `DELETE /api/appointments/:id` - Delete appointment

### Health Submissions
- `GET /api/health-submissions` - Get all submissions
- `POST /api/health-submissions` - Create submission
- `PUT /api/health-submissions/:id/review` - Mark as reviewed

### Notifications
- `GET /api/notifications` - Get all notifications
- `GET /api/notifications/unread/count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read

## Default Admin Credentials

- Email: `admin@clinic.com`
- Password: `admin123`

## Project Structure

```
clinic-system/
├── server/                 # Backend server
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── server.js          # Server entry point
│   └── package.json       # Backend dependencies
├── src/                   # Frontend React app
│   ├── services/          # API service layer
│   ├── App.jsx            # Main app component
│   └── App.css            # Styles
└── package.json           # Frontend dependencies
```

## Development

The frontend is configured to proxy API requests to the backend server automatically. Make sure both servers are running for full functionality.

## Production Build

### Frontend
```bash
npm run build
```

### Backend
The backend server can be deployed to any Node.js hosting service (Heroku, Railway, Render, etc.)

## License

MIT
