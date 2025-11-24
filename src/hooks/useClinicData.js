import { useState, useEffect } from 'react'
import { 
  patientAPI, 
  appointmentAPI, 
  healthSubmissionAPI, 
  notificationAPI 
} from '../services/api'

export function useClinicData() {
  const [patients, setPatients] = useState([])
  const [appointments, setAppointments] = useState([])
  const [healthSubmissions, setHealthSubmissions] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch all data
  const fetchAllData = async () => {
    try {
      setLoading(true)
      const [patientsData, appointmentsData, submissionsData, notificationsData] = await Promise.all([
        patientAPI.getAll(),
        appointmentAPI.getAll(),
        healthSubmissionAPI.getAll(),
        notificationAPI.getAll()
      ])
      
      setPatients(patientsData)
      setAppointments(appointmentsData)
      setHealthSubmissions(submissionsData)
      setNotifications(notificationsData)
      setError(null)
    } catch (err) {
      console.error('Error fetching data:', err)
      setError(err.message)
      // Fallback to empty arrays if API fails
      setPatients([])
      setAppointments([])
      setHealthSubmissions([])
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAllData()
  }, [])

  // Patient operations
  const addPatient = async (patientData) => {
    try {
      const newPatient = await patientAPI.create(patientData)
      await fetchAllData() // Refresh all data to ensure consistency
      return newPatient
    } catch (err) {
      throw err
    }
  }

  const updatePatient = async (id, updates) => {
    try {
      const updated = await patientAPI.update(id, updates)
      await fetchAllData() // Refresh all data to ensure consistency
      return updated
    } catch (err) {
      throw err
    }
  }

  const deletePatient = async (id) => {
    try {
      await patientAPI.delete(id)
      await fetchAllData() // Refresh all data to ensure consistency
    } catch (err) {
      throw err
    }
  }

  const addConsultation = async (patientId, consultationData) => {
    try {
      const updated = await patientAPI.addConsultation(patientId, consultationData)
      await fetchAllData() // Refresh all data to ensure consistency
      return updated
    } catch (err) {
      throw err
    }
  }

  const addVaccination = async (patientId, vaccinationData) => {
    try {
      const updated = await patientAPI.addVaccination(patientId, vaccinationData)
      await fetchAllData() // Refresh all data to ensure consistency
      return updated
    } catch (err) {
      throw err
    }
  }

  // Appointment operations
  const addAppointment = async (appointmentData) => {
    try {
      const newAppointment = await appointmentAPI.create(appointmentData)
      await fetchAllData() // Refresh all data to ensure consistency
      return newAppointment
    } catch (err) {
      throw err
    }
  }

  const updateAppointmentStatus = async (id, status) => {
    try {
      const updated = await appointmentAPI.updateStatus(id, status)
      await fetchAllData() // Refresh all data to ensure consistency
      return updated
    } catch (err) {
      throw err
    }
  }

  const deleteAppointment = async (id) => {
    try {
      await appointmentAPI.delete(id)
      await fetchAllData() // Refresh all data to ensure consistency
    } catch (err) {
      throw err
    }
  }

  // Health submission operations
  const addHealthSubmission = async (submissionData) => {
    try {
      const newSubmission = await healthSubmissionAPI.create(submissionData)
      await fetchAllData() // Refresh all data to ensure consistency
      return newSubmission
    } catch (err) {
      throw err
    }
  }

  const markSubmissionAsReviewed = async (id, reviewedBy) => {
    try {
      const updated = await healthSubmissionAPI.markAsReviewed(id, reviewedBy)
      await fetchAllData() // Refresh all data to ensure consistency
      return updated
    } catch (err) {
      throw err
    }
  }

  // Notification operations
  const markNotificationAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id)
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n))
    } catch (err) {
      throw err
    }
  }

  const markAllNotificationsAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead()
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch (err) {
      throw err
    }
  }

  return {
    // Data
    patients,
    appointments,
    healthSubmissions,
    notifications,
    loading,
    error,
    
    // Patient operations
    addPatient,
    updatePatient,
    deletePatient,
    addConsultation,
    addVaccination,
    
    // Appointment operations
    addAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    
    // Health submission operations
    addHealthSubmission,
    markSubmissionAsReviewed,
    
    // Notification operations
    markNotificationAsRead,
    markAllNotificationsAsRead,
    
    // Refresh
    refreshData: fetchAllData
  }
}

