import express from 'express'
import UserAccount from '../models/UserAccount.js'
import Patient from '../models/Patient.js'
import Notification from '../models/Notification.js'

const router = express.Router()

// Get all user accounts
router.get('/', async (req, res) => {
  try {
    const accounts = await UserAccount.find()
    res.json(accounts)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create new user account (signup)
router.post('/signup', async (req, res) => {
  try {
    const { guardianName, email, contactNumber, password, childName, childSex, childDateOfBirth, childAllergies } = req.body
    
    // Check if email already exists (if provided)
    if (email) {
      const existingAccount = await UserAccount.findOne({ email })
      if (existingAccount) {
        return res.status(400).json({ message: 'Email already registered' })
      }
    }
    
    // Create user account
    const newAccount = await UserAccount.create({
      email: email || undefined,
      password,
      guardianName,
      contactNumber,
      children: [],
      status: 'active'
    })
    
    // Create patient (child)
    const newPatient = await Patient.create({
      name: childName,
      sex: childSex,
      dateOfBirth: childDateOfBirth,
      parentName: guardianName,
      contactNumber,
      allergies: childAllergies,
      accountId: newAccount._id,
      consultations: [],
      vaccinations: []
    })
    
    // Update account with child reference
    newAccount.children.push(newPatient._id)
    await newAccount.save()
    
    // Create notification for admin
    await Notification.create({
      type: 'new_patient',
      message: `New patient registered: ${childName} (Guardian: ${guardianName})`,
      patientId: newPatient._id,
      accountId: newAccount._id,
      read: false
    })
    
    res.json({
      success: true,
      account: newAccount,
      patient: newPatient,
      user: {
        type: 'patient',
        accountId: newAccount._id.toString(),
        email: newAccount.email || '',
        guardianName: newAccount.guardianName,
        children: [newPatient]
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router

