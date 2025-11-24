import express from 'express'
import Patient from '../models/Patient.js'
import Appointment from '../models/Appointment.js'
import HealthSubmission from '../models/HealthSubmission.js'
import Notification from '../models/Notification.js'
import UserAccount from '../models/UserAccount.js'

const router = express.Router()

// Middleware to check if user is admin (simple check for now)
const isAdmin = (req, res, next) => {
  // In production, use proper JWT authentication
  // For now, we'll check via a header or query param
  // This is a placeholder - implement proper auth middleware
  next()
}

// ========== PATIENT MANAGEMENT (Admin Only) ==========

// Get all patients (Admin)
router.get('/patients', isAdmin, async (req, res) => {
  try {
    const patients = await Patient.find().populate('accountId')
    res.json(patients)
  } catch (error) {
    console.error('Error fetching patients:', error)
    res.status(500).json({ 
      message: error.message || 'Failed to fetch patients',
      error: 'Database error'
    })
  }
})

// Get patient by ID (Admin)
router.get('/patients/:id', isAdmin, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('accountId')
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }
    res.json(patient)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create new patient (Admin)
router.post('/patients', isAdmin, async (req, res) => {
  try {
    const patient = await Patient.create(req.body)
    res.status(201).json(patient)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Update patient (Admin)
router.put('/patients/:id', isAdmin, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }
    res.json(patient)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Delete patient (Admin)
router.delete('/patients/:id', isAdmin, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id)
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }
    res.json({ message: 'Patient deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== CONSULTATION MANAGEMENT (Admin Only) ==========

// Add consultation to patient (Admin)
router.post('/patients/:id/consultations', isAdmin, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }
    
    const consultation = {
      date: new Date().toISOString().split('T')[0],
      ...req.body
    }
    
    patient.consultations.push(consultation)
    await patient.save()
    res.json(patient)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== VACCINATION MANAGEMENT (Admin Only) ==========

// Add vaccination to patient (Admin)
router.post('/patients/:id/vaccinations', isAdmin, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }
    
    patient.vaccinations.push(req.body)
    await patient.save()
    res.json(patient)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== APPOINTMENT MANAGEMENT (Admin Only) ==========

// Get all appointments (Admin)
router.get('/appointments', isAdmin, async (req, res) => {
  try {
    const appointments = await Appointment.find().populate('patientId')
    res.json(appointments)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Update appointment status (Admin)
router.put('/appointments/:id/status', isAdmin, async (req, res) => {
  try {
    const { status } = req.body
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('patientId')
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }
    res.json(appointment)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Delete appointment (Admin)
router.delete('/appointments/:id', isAdmin, async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id)
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }
    res.json({ message: 'Appointment deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== HEALTH SUBMISSIONS MANAGEMENT (Admin Only) ==========

// Get all health submissions (Admin)
router.get('/health-submissions', isAdmin, async (req, res) => {
  try {
    const submissions = await HealthSubmission.find().populate('patientId')
    res.json(submissions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Mark health submission as reviewed (Admin)
router.put('/health-submissions/:id/review', isAdmin, async (req, res) => {
  try {
    const submission = await HealthSubmission.findByIdAndUpdate(
      req.params.id,
      {
        status: 'reviewed',
        reviewedAt: new Date(),
        reviewedBy: 'Admin'
      },
      { new: true }
    ).populate('patientId')
    
    if (!submission) {
      return res.status(404).json({ message: 'Health submission not found' })
    }
    res.json(submission)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== NOTIFICATIONS MANAGEMENT (Admin Only) ==========

// Get all notifications (Admin)
router.get('/notifications', isAdmin, async (req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 })
    res.json(notifications)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Mark notification as read (Admin)
router.put('/notifications/:id/read', isAdmin, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { read: true },
      { new: true }
    )
    
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' })
    }
    res.json(notification)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Mark all notifications as read (Admin)
router.put('/notifications/read-all', isAdmin, async (req, res) => {
  try {
    await Notification.updateMany({}, { read: true })
    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== USER ACCOUNT MANAGEMENT (Admin Only) ==========

// Get all user accounts (Admin)
router.get('/users', isAdmin, async (req, res) => {
  try {
    const users = await UserAccount.find()
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router

