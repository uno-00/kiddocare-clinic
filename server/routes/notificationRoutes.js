import express from 'express'
import Notification from '../models/Notification.js'

const router = express.Router()

// Get all notifications
router.get('/', async (req, res) => {
  try {
    const { read } = req.query
    const query = read !== undefined ? { read: read === 'true' } : {}
    const notifications = await Notification.find(query)
      .sort({ timestamp: -1 })
      .limit(50)
    res.json(notifications)
  } catch (error) {
    console.error('Error fetching notifications:', error)
    res.status(500).json({ 
      message: error.message || 'Failed to fetch notifications',
      error: 'Database error'
    })
  }
})

// Get unread notifications count
router.get('/unread/count', async (req, res) => {
  try {
    const count = await Notification.countDocuments({ read: false })
    res.json({ count })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Mark notification as read
router.put('/:id/read', async (req, res) => {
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

// Mark all notifications as read
router.put('/read-all', async (req, res) => {
  try {
    await Notification.updateMany({ read: false }, { read: true })
    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router

