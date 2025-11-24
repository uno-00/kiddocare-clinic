import express from 'express'
import UserAccount from '../models/UserAccount.js'
import Patient from '../models/Patient.js'
import Notification from '../models/Notification.js'

const router = express.Router()

// ========== ADMIN AUTHENTICATION ==========

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    // Simple admin check (in production, use proper authentication)
    if (email === 'admin@clinic.com' && password === 'admin123') {
      res.json({ 
        success: true, 
        user: { type: 'admin' } 
      })
    } else {
      res.status(401).json({ 
        success: false, 
        message: 'Invalid admin credentials' 
      })
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
})

// ========== PATIENT AUTHENTICATION ==========

// Patient Login
router.post('/patient/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const account = await UserAccount.findOne({
      $or: [
        { email: email },
        { contactNumber: email }
      ],
      password: password,
      status: 'active'
    })
    
    if (!account) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email/contact number or password' 
      })
    }
    
    const patients = await Patient.find({ accountId: account._id })
    
    // Create login notification
    await Notification.create({
      type: 'patient_login',
      message: `Patient logged in: ${account.guardianName}`,
      accountId: account._id,
      read: false
    })
    
    res.json({
      success: true,
      user: {
        type: 'patient',
        accountId: account._id.toString(),
        email: account.email || '',
        guardianName: account.guardianName,
        children: patients
      }
    })
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    })
  }
})

export default router

