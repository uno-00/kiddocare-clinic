import express from 'express'
import Patient from '../models/Patient.js'
import Appointment from '../models/Appointment.js'
import HealthSubmission from '../models/HealthSubmission.js'
import Notification from '../models/Notification.js'
import UserAccount from '../models/UserAccount.js'

const router = express.Router()

// Middleware to verify patient access (should check if user owns the patient)
const verifyPatientAccess = async (req, res, next) => {
  // In production, verify JWT token and check if patient belongs to user's account
  // For now, this is a placeholder
  next()
}

// ========== PATIENT PROFILE (Patient Access) ==========

// Get patient's own profile
router.get('/profile/:id', verifyPatientAccess, async (req, res) => {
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

// Get patients by account ID (for logged-in patient user)
router.get('/account/:accountId', verifyPatientAccess, async (req, res) => {
  try {
    const patients = await Patient.find({ accountId: req.params.accountId })
    res.json(patients)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== APPOINTMENT MANAGEMENT (Patient Access) ==========

// Get patient's appointments
router.get('/appointments/:patientId', verifyPatientAccess, async (req, res) => {
  try {
    const appointments = await Appointment.find({ 
      patientId: req.params.patientId 
    }).populate('patientId')
    res.json(appointments)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create appointment (Patient)
router.post('/appointments', verifyPatientAccess, async (req, res) => {
  try {
    const appointment = await Appointment.create({
      ...req.body,
      status: 'scheduled'
    })
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId')
    res.status(201).json(populatedAppointment)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ========== HEALTH SUBMISSIONS (Patient Access) ==========

// Get patient's health submissions
router.get('/health-submissions/:patientId', verifyPatientAccess, async (req, res) => {
  try {
    const submissions = await HealthSubmission.find({ 
      patientId: req.params.patientId 
    }).populate('patientId')
    res.json(submissions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create health submission (Patient)
router.post('/health-submissions', verifyPatientAccess, async (req, res) => {
  try {
    const submission = await HealthSubmission.create({
      ...req.body,
      status: 'submitted',
      submittedAt: new Date()
    })
    
    // Create notification for admin
    await Notification.create({
      type: 'health_submission',
      message: `New health submission from patient: ${req.body.patientName}`,
      read: false
    })
    
    const populatedSubmission = await HealthSubmission.findById(submission._id)
      .populate('patientId')
    res.status(201).json(populatedSubmission)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router
