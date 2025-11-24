import express from 'express'
import mongoose from 'mongoose'
import Appointment from '../models/Appointment.js'
import Notification from '../models/Notification.js'
import Patient from '../models/Patient.js'

const router = express.Router()

// Get all appointments
router.get('/', async (req, res) => {
  try {
    const appointments = await Appointment.find().populate('patientId')
    res.json(appointments)
  } catch (error) {
    console.error('Error fetching appointments:', error)
    res.status(500).json({ 
      message: error.message || 'Failed to fetch appointments',
      error: 'Database error'
    })
  }
})

// Get appointment by ID
router.get('/:id', async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate('patientId')
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }
    res.json(appointment)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create new appointment
router.post('/', async (req, res) => {
  try {
    // Validate and convert patientId to ObjectId
    let patientId = req.body.patientId
    
    // Handle different patientId formats
    if (patientId === null || patientId === undefined) {
      return res.status(400).json({ 
        message: 'patientId is required',
        error: 'Missing patientId'
      })
    }
    
    // Convert to string if it's a number (this should not happen, but handle it)
    if (typeof patientId === 'number') {
      console.warn('Received numeric patientId:', patientId, '- This should be a MongoDB ObjectId string')
      return res.status(400).json({ 
        message: `Invalid patientId format. Received number: ${patientId}. Expected MongoDB ObjectId (24-character hex string). Please refresh the page and try again.`,
        error: 'Invalid patientId format - numeric ID received'
      })
    }
    
    // If it's an object, try to extract _id or convert to string
    if (typeof patientId === 'object') {
      if (patientId._id) {
        patientId = patientId._id
      } else if (patientId.toString) {
        patientId = patientId.toString()
      } else {
        return res.status(400).json({ 
          message: 'Invalid patientId object format',
          error: 'Invalid patientId format'
        })
      }
    }
    
    // Now patientId should be a string - validate it's a valid ObjectId
    if (typeof patientId !== 'string' || !mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ 
        message: `Invalid patientId format. Expected MongoDB ObjectId (24-character hex string), got: ${patientId} (type: ${typeof patientId}). Please refresh the page and try again.`,
        error: 'Invalid patientId format'
      })
    }
    
    // Convert to ObjectId
    patientId = new mongoose.Types.ObjectId(patientId)
    
    // Get patient info for notification
    const patient = await Patient.findById(patientId)
    if (!patient) {
      return res.status(404).json({ 
        message: 'Patient not found',
        error: 'Patient not found'
      })
    }
    
    const appointment = await Appointment.create({
      ...req.body,
      patientId: patientId,
      status: 'scheduled'
    })
    
    // Create notification for admin about new appointment
    await Notification.create({
      type: 'new_appointment',
      message: `New appointment scheduled: ${patient.name} on ${req.body.date} at ${req.body.time}`,
      patientId: patientId,
      read: false
    })
    
    // Populate patientId before returning
    await appointment.populate('patientId')
    res.status(201).json(appointment)
  } catch (error) {
    console.error('Error creating appointment:', error)
    res.status(500).json({ 
      message: error.message || 'Failed to create appointment',
      error: 'Database error'
    })
  }
})

// Update appointment status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }
    res.json(appointment)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Delete appointment
router.delete('/:id', async (req, res) => {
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

export default router

