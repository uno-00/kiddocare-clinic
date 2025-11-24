import express from 'express'
import mongoose from 'mongoose'
import HealthSubmission from '../models/HealthSubmission.js'
import Notification from '../models/Notification.js'

const router = express.Router()

// Get all health submissions
router.get('/', async (req, res) => {
  try {
    const submissions = await HealthSubmission.find()
      .populate('patientId')
      .sort({ submittedAt: -1 })
    res.json(submissions)
  } catch (error) {
    console.error('Error fetching health submissions:', error)
    res.status(500).json({ 
      message: error.message || 'Failed to fetch health submissions',
      error: 'Database error'
    })
  }
})

// Get health submission by ID
router.get('/:id', async (req, res) => {
  try {
    const submission = await HealthSubmission.findById(req.params.id)
      .populate('patientId')
    if (!submission) {
      return res.status(404).json({ message: 'Health submission not found' })
    }
    res.json(submission)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create new health submission
router.post('/', async (req, res) => {
  try {
    // Validate and convert patientId to ObjectId
    let patientId = req.body.patientId
    
    // If patientId is not a valid ObjectId, return error
    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ 
        message: `Invalid patientId format. Expected MongoDB ObjectId, got: ${patientId} (type: ${typeof patientId})`,
        error: 'Invalid patientId format'
      })
    }
    
    // Convert to ObjectId if it's a string
    if (typeof patientId === 'string') {
      patientId = new mongoose.Types.ObjectId(patientId)
    }
    
    const submission = await HealthSubmission.create({
      ...req.body,
      patientId: patientId,
      status: 'submitted',
      submittedAt: new Date()
    })
    
    // Create notification for admin
    await Notification.create({
      type: 'health_submission',
      message: `New health submission from ${submission.patientName} (${submission.guardianName})`,
      submissionId: submission._id,
      patientId: submission.patientId,
      read: false
    })
    
    // Populate patientId before returning
    await submission.populate('patientId')
    res.status(201).json(submission)
  } catch (error) {
    console.error('Error creating health submission:', error)
    res.status(500).json({ 
      message: error.message || 'Failed to create health submission',
      error: 'Database error'
    })
  }
})

// Update health submission (mark as reviewed)
router.put('/:id/review', async (req, res) => {
  try {
    const { reviewedBy } = req.body
    const submission = await HealthSubmission.findByIdAndUpdate(
      req.params.id,
      {
        status: 'reviewed',
        reviewedAt: new Date(),
        reviewedBy: reviewedBy || 'Admin'
      },
      { new: true }
    )
    if (!submission) {
      return res.status(404).json({ message: 'Health submission not found' })
    }
    res.json(submission)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router

