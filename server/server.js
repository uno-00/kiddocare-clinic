import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import userRoutes from './routes/userRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import appointmentRoutes from './routes/appointmentRoutes.js'
import healthSubmissionRoutes from './routes/healthSubmissionRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import authRoutes from './routes/authRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5001

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// MongoDB connection check middleware
app.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    // MongoDB not connected
    if (req.path === '/api/health') {
      // Allow health check to proceed
      return next()
    }
    return res.status(503).json({ 
      message: 'Database connection not available. Please check MongoDB connection.',
      error: 'MongoDB not connected',
      readyState: mongoose.connection.readyState
    })
  }
  next()
})

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clinic-system'

// Connect to MongoDB with retry logic
const connectMongoDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // Wait up to 10 seconds
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      retryWrites: true,
      w: 'majority'
    })
    console.log('✅ Connected to MongoDB')
    console.log(`📊 Database: ${mongoose.connection.name}`)
    console.log(`🌐 Host: ${mongoose.connection.host}`)
    console.log(`🔌 Connection State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`)
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message)
    console.log('\n💡 Troubleshooting:')
    console.log('1. Check if MongoDB is running locally')
    console.log('2. Verify your .env file has correct MONGODB_URI')
    console.log('3. For MongoDB Atlas, check network access settings')
    console.log('4. Ensure connection string is correct')
    console.log('5. Try restarting MongoDB service\n')
    // Retry connection after 5 seconds
    setTimeout(connectMongoDB, 5000)
  }
}

// Start MongoDB connection
connectMongoDB()

// Handle MongoDB connection events
mongoose.connection.on('disconnected', () => {
  console.log('⚠️ MongoDB disconnected - attempting to reconnect...')
  setTimeout(connectMongoDB, 5000)
})

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err.message)
})

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected')
})

// Routes - Separated by Admin and Patient
// Authentication routes (both admin and patient)
app.use('/api/auth', authRoutes)

// Admin routes (all admin operations)
app.use('/api/admin', adminRoutes)

// Patient routes (patient-specific operations)
app.use('/api/patient', patientRoutes)

// Legacy routes (for backward compatibility - can be removed later)
app.use('/api/users', userRoutes)
app.use('/api/patients', patientRoutes) // Admin operations moved to /api/admin/patients
app.use('/api/appointments', appointmentRoutes) // Split between admin and patient
app.use('/api/health-submissions', healthSubmissionRoutes) // Split between admin and patient
app.use('/api/notifications', notificationRoutes) // Admin operations moved to /api/admin/notifications

// Health check
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    database: dbStatus
  })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📡 API available at http://localhost:${PORT}/api`)
  console.log(`📊 MongoDB Status: ${mongoose.connection.readyState === 1 ? '✅ Connected' : '❌ Not Connected'}`)
})

