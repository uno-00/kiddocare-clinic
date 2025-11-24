import { useState, useEffect, useRef } from 'react'
import './App.css'
import { authAPI, userAPI } from './services/api'
import { useClinicData } from './hooks/useClinicData'

// Helper function to calculate age from date of birth
const calculateAge = (dateOfBirth) => {
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

// Vaccine schedule data
const vaccineSchedules = {
  'BCG': { doses: 1, interval: null },
  'Hepa B': { doses: 3, interval: 30 },
  'OPV': { doses: 4, interval: 60 },
  'DPT': { doses: 5, interval: 60 },
  'MMR': { doses: 2, interval: 365 },
  'Varicella': { doses: 2, interval: 90 },
  'Hib': { doses: 4, interval: 60 },
  'PCV': { doses: 4, interval: 60 },
  'Rotavirus': { doses: 3, interval: 60 },
  'Hepa A': { doses: 2, interval: 180 }
}

// User accounts storage (in real app, this would be a backend/database)
const initialUserAccounts = [
  {
    id: 1,
    email: 'sarah@example.com',
    password: 'password123',
    guardianName: 'Sarah Johnson',
    contactNumber: '555-0101',
    children: [1], // patient IDs
    status: 'active'
  }
]

// Sample patients data
const initialPatients = [
  {
    id: 1,
    name: 'Emma Johnson',
    sex: 'Female',
    dateOfBirth: '2019-03-15',
    parentName: 'Sarah Johnson',
    contactNumber: '555-0101',
    allergies: 'Peanuts, Penicillin',
    consultations: [],
    vaccinations: [],
    accountId: 1 // linked to user account
  }
]

const initialAppointments = []

// Health submissions from patients
const initialHealthSubmissions = []

// Notifications for admin
const initialNotifications = []

// Admin credentials (in real app, this would be secure)
const ADMIN_EMAIL = 'admin@clinic.com'
const ADMIN_PASSWORD = 'admin123'

function App() {
  const [currentUser, setCurrentUser] = useState(null) // { type: 'patient'|'admin', data: {...} }
  const [userAccounts, setUserAccounts] = useState([])
  const [showPatientLogin, setShowPatientLogin] = useState(true) // true = login, false = signup
  
  // Use custom hook for clinic data (connects to MongoDB via API)
  const {
    patients,
    appointments,
    healthSubmissions,
    notifications,
    loading: dataLoading,
    addPatient,
    updatePatient,
    deletePatient,
    addConsultation,
    addVaccination,
    addAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    addHealthSubmission,
    markSubmissionAsReviewed,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    refreshData
  } = useClinicData()
  
  // Helper to convert MongoDB _id to id for compatibility
  const normalizeId = (item) => {
    if (!item) return item
    if (Array.isArray(item)) {
      return item.map(i => ({ ...i, id: i._id || i.id }))
    }
    return { ...item, id: item._id || item.id }
  }
  
  const setPatients = (newPatients) => {
    // This is handled by the hook, but we keep it for compatibility
    refreshData()
  }
  
  const setAppointments = (newAppointments) => {
    // This is handled by the hook, but we keep it for compatibility
    refreshData()
  }
  
  const setHealthSubmissions = (newSubmissions) => {
    // This is handled by the hook, but we keep it for compatibility
    refreshData()
  }
  
  const setNotifications = (newNotifications) => {
    // This is handled by the hook, but we keep it for compatibility
    refreshData()
  }
  const [landingView, setLandingView] = useState(() => {
    // Get hash on initial load - check multiple ways
    const fullUrl = window.location.href
    const hash = window.location.hash || ''
    
    // Extract hash from URL if not in window.location.hash
    let hashValue = hash
    if (!hashValue && fullUrl.includes('#')) {
      hashValue = '#' + fullUrl.split('#')[1]
    }
    
    // Clean hash (remove #)
    const hashClean = hashValue.replace('#', '').trim()
    
    // Check if hash contains '/admin' - multiple checks for reliability
    if (hashValue.includes('/admin') || 
        hashClean.includes('/admin') || 
        hashClean.startsWith('/admin') ||
        fullUrl.includes('/admin')) {
      return 'admin'
    }
    
    // Default to patient
    return 'patient'
  }) // 'patient' | 'admin'

  useEffect(() => {
    const updateLandingView = () => {
      const fullUrl = window.location.href
      const hash = window.location.hash || ''
      
      // Extract hash from URL if not in window.location.hash
      let hashValue = hash
      if (!hashValue && fullUrl.includes('#')) {
        hashValue = '#' + fullUrl.split('#')[1]
      }
      
      // Clean hash (remove #)
      const hashClean = hashValue.replace('#', '').trim()
      
      // Check if hash contains '/admin' - multiple checks for reliability
      if (hashValue.includes('/admin') || 
          hashClean.includes('/admin') || 
          hashClean.startsWith('/admin') ||
          fullUrl.includes('/admin')) {
        setLandingView('admin')
      } else {
        // Default to patient for root, /patient, or any other route
        setLandingView('patient')
      }
    }
    
    // Check hash immediately on mount
    updateLandingView()
    
    // Also check on hash change
    window.addEventListener('hashchange', updateLandingView)
    
    // Check again after a brief moment to catch any late hash updates
    const timeoutId = setTimeout(updateLandingView, 50)
    
    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('hashchange', updateLandingView)
    }
  }, [])

  // If not logged in, show landing page based on URL
  if (!currentUser) {
    // Admin landing page - ONLY for admin, separate URL
    if (landingView === 'admin') {
      return (
        <AdminLoginPage
          onLogin={async (credentials) => {
            try {
              const result = await authAPI.adminLogin(credentials.email, credentials.password)
              if (result.success) {
                setCurrentUser({ type: 'admin' })
                window.location.hash = '/admin/dashboard'
                refreshData() // Refresh data when admin logs in
              }
            } catch (error) {
              alert(error.message || 'Login failed')
            }
          }}
          onBack={() => { window.location.hash = '/patient' }}
        />
      )
    }

    // Patient landing page - ONLY for patient, separate URL
    // Default to patient if no hash or if hash is /patient
    return (
      <PatientLandingPage
        userAccounts={userAccounts}
        setUserAccounts={setUserAccounts}
        patients={patients}
        setPatients={setPatients}
        notifications={notifications}
        setNotifications={setNotifications}
        onLogin={(user) => {
          setCurrentUser(user)
          window.location.hash = '/patient/dashboard'
        }}
        showLogin={showPatientLogin}
        setShowLogin={setShowPatientLogin}
        onBack={() => {
          setShowPatientLogin(true)
          window.location.hash = '/patient'
        }}
      />
    )
  }

  // Admin view
  if (currentUser.type === 'admin') {
    return (
      <AdminDashboard
        patients={patients}
        setPatients={setPatients}
        appointments={appointments}
        setAppointments={setAppointments}
        healthSubmissions={healthSubmissions}
        setHealthSubmissions={setHealthSubmissions}
        notifications={notifications}
        setNotifications={setNotifications}
        onAddPatient={addPatient}
        onUpdatePatient={updatePatient}
        onDeletePatient={deletePatient}
        onAddConsultation={addConsultation}
        onAddVaccination={addVaccination}
        onAddAppointment={addAppointment}
        onUpdateAppointmentStatus={updateAppointmentStatus}
        onDeleteAppointment={deleteAppointment}
        onMarkSubmissionAsReviewed={markSubmissionAsReviewed}
        onMarkNotificationAsRead={markNotificationAsRead}
        onMarkAllNotificationsAsRead={markAllNotificationsAsRead}
        onLogout={() => {
          setCurrentUser(null)
          window.location.hash = '/admin'
          setLandingView('admin')
        }}
        calculateAge={calculateAge}
        vaccineSchedules={vaccineSchedules}
        dataLoading={dataLoading}
      />
    )
  }

  // Patient view
  return (
    <PatientDashboard
      currentUser={currentUser}
      patients={normalizeId(patients)}
      appointments={normalizeId(appointments)}
      setAppointments={setAppointments}
      healthSubmissions={normalizeId(healthSubmissions)}
      setHealthSubmissions={setHealthSubmissions}
      notifications={notifications}
      setNotifications={setNotifications}
      userAccounts={userAccounts}
      onAddAppointment={addAppointment}
      onAddHealthSubmission={addHealthSubmission}
      onLogout={() => {
        setCurrentUser(null)
        window.location.hash = '/patient'
        setLandingView('patient')
      }}
      calculateAge={calculateAge}
      vaccineSchedules={vaccineSchedules}
      dataLoading={dataLoading}
    />
  )
}

// Welcome Page - Choose between Admin and Patient
function WelcomePage({ onSelectAdmin, onSelectPatient }) {
  return (
    <div className="landing-page welcome-page">
      <div className="welcome-container">
        <div className="welcome-header">
          <h1>🏥 KiddoCare Clinic</h1>
          <p className="welcome-subtitle">Welcome to KiddoCare Clinic Management System</p>
        </div>
        
        <div className="welcome-options">
          <div className="welcome-card admin-card" onClick={onSelectAdmin}>
            <div className="welcome-icon">👨‍⚕️</div>
            <h2>Admin Portal</h2>
            <p>Access the admin dashboard to manage patients, appointments, and KiddoCare Clinic operations.</p>
            <button className="btn-primary btn-full" onClick={onSelectAdmin}>
              Admin Login
            </button>
          </div>
          
          <div className="welcome-card patient-card" onClick={onSelectPatient}>
            <div className="welcome-icon">👤</div>
            <h2>Patient Portal</h2>
            <p>Sign in to manage your child's health records, appointments, and vaccinations.</p>
            <button className="btn-primary btn-full" onClick={onSelectPatient}>
              Patient Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Patient Landing Page (Login/Signup)
function PatientLandingPage({ userAccounts, setUserAccounts, patients, setPatients, notifications, setNotifications, onLogin, showLogin, setShowLogin, onBack }) {
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const emailLoginRef = useRef(null)
  const [signupForm, setSignupForm] = useState({
    guardianName: '',
    email: '',
    contactNumber: '',
    password: '',
    confirmPassword: '',
    childName: '',
    childSex: '',
    childDateOfBirth: '',
    childAllergies: ''
  })

  useEffect(() => {
    if (showLogin && emailLoginRef.current) {
      emailLoginRef.current.focus()
    }
  }, [showLogin])
  
  // Check if we're on the main welcome page (no back button needed)
  const hash = window.location.hash.replace('#', '')
  const isWelcomePage = hash === '' || hash === '/'

  const handleLogin = async (e) => {
    e.preventDefault()
    
    try {
      // Use API for login to get proper MongoDB data with valid _id fields
      const result = await authAPI.patientLogin(loginForm.email, loginForm.password)
      
      if (result.success && result.user) {
        // Login successful - user object has proper _id fields from MongoDB
        onLogin(result.user)
        
        // Reset form
        setLoginForm({ email: '', password: '' })
      } else {
        alert(result.message || 'Invalid email/contact number or password')
      }
    } catch (error) {
      console.error('Login error:', error)
      // Fallback to local login if API fails (for development/testing)
      const account = userAccounts.find(acc => {
        const emailMatch = acc.email && acc.email === loginForm.email
        const contactMatch = acc.contactNumber === loginForm.email
        return (emailMatch || contactMatch) && acc.password === loginForm.password && acc.status === 'active'
      })
      
      if (account) {
        // Match by accountId - handle both _id and id formats
        const accountId = account._id?.toString?.() || account._id || account.id?.toString?.() || account.id
        const userChildren = patients.filter(p => {
          const pAccountId = p.accountId?._id?.toString?.() || p.accountId?._id || p.accountId?.toString?.() || p.accountId
          return pAccountId === accountId || pAccountId?.toString() === accountId?.toString()
        })
        
        onLogin({
          type: 'patient',
          accountId: accountId,
          email: account.email || '',
          guardianName: account.guardianName,
          children: userChildren
        })
      } else {
        alert('Invalid email/contact number or password')
      }
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    
    if (signupForm.password !== signupForm.confirmPassword) {
      alert('Passwords do not match')
      return
    }

    try {
      // Use API to create account and patient
      const result = await userAPI.signup({
        guardianName: signupForm.guardianName,
        email: signupForm.email || undefined,
        contactNumber: signupForm.contactNumber,
        password: signupForm.password,
        childName: signupForm.childName,
        childSex: signupForm.childSex,
        childDateOfBirth: signupForm.childDateOfBirth,
        childAllergies: signupForm.childAllergies
      })

      if (result.success && result.user) {
        // Auto login after signup
        onLogin(result.user)
        
        // Reset form
        setSignupForm({
          guardianName: '',
          email: '',
          contactNumber: '',
          password: '',
          confirmPassword: '',
          childName: '',
          childSex: '',
          childDateOfBirth: '',
          childAllergies: ''
        })
      } else {
        alert(result.message || 'Signup failed. Please try again.')
      }
    } catch (error) {
      console.error('Signup error:', error)
      alert(error.message || 'Failed to create account. Please try again.')
    }
  }

  return (
    <div className="landing-page patient-landing">
      <div className="auth-wrapper">
        <div className="auth-info-panel">
          <span className="welcome-badge patient">Patient Portal</span>
          <h2 className="auth-heading">Stay in sync with your child&apos;s care</h2>
          <p className="auth-copy">
            Sign in to manage appointments, track immunizations, and keep records up to date for every visit.
          </p>
          <ul className="feature-list">
            <li>Personalized vaccine timelines</li>
            <li>Secure access to child health records</li>
            <li>Easy appointment booking and tracking</li>
          </ul>
        </div>
        <div className="auth-card">
          <div className="auth-card-header">
            <div className="auth-tabs">
              <button
                className={showLogin ? 'active' : ''}
                onClick={() => setShowLogin(true)}
                type="button"
              >
                Log In
              </button>
              <button
                className={!showLogin ? 'active' : ''}
                onClick={() => setShowLogin(false)}
                type="button"
              >
                Create Account
              </button>
            </div>
          </div>

          {showLogin ? (
            <form className="auth-form" onSubmit={handleLogin}>
              <h2>Welcome back</h2>
              <p className="auth-subtitle">Sign in with your registered email and password.</p>
              <div className="form-group">
                <label htmlFor="patient-login-email">Email or Contact Number *</label>
                <input
                  id="patient-login-email"
                  type="text"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="your@email.com or phone number"
                  autoComplete="username"
                  ref={emailLoginRef}
                />
              </div>
              <div className="form-group">
                <label htmlFor="patient-login-password">Password *</label>
                <input
                  id="patient-login-password"
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
              </div>
              <button type="submit" className="btn-primary btn-full">Log In</button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleSignup}>
              <h2>Create your account</h2>
              <div className="form-section">
                <h3>Guardian Information</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="guardian-name">Guardian Name *</label>
                    <input
                      id="guardian-name"
                      type="text"
                      required
                      value={signupForm.guardianName}
                      onChange={(e) => setSignupForm({ ...signupForm, guardianName: e.target.value })}
                      autoComplete="name"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="guardian-email">Email (Optional)</label>
                    <input
                      id="guardian-email"
                      type="email"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      autoComplete="email"
                      placeholder="your@email.com"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="guardian-contact">Contact Number *</label>
                    <input
                      id="guardian-contact"
                      type="tel"
                      required
                      value={signupForm.contactNumber}
                      onChange={(e) => setSignupForm({ ...signupForm, contactNumber: e.target.value })}
                      autoComplete="tel"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="guardian-password">Password *</label>
                    <input
                      id="guardian-password"
                      type="password"
                      required
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="guardian-confirm-password">Confirm Password *</label>
                    <input
                      id="guardian-confirm-password"
                      type="password"
                      required
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      autoComplete="new-password"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Child Information</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="child-name">Child&apos;s Name *</label>
                    <input
                      id="child-name"
                      type="text"
                      required
                      value={signupForm.childName}
                      onChange={(e) => setSignupForm({ ...signupForm, childName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="child-sex">Sex *</label>
                    <select
                      id="child-sex"
                      required
                      value={signupForm.childSex}
                      onChange={(e) => setSignupForm({ ...signupForm, childSex: e.target.value })}
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="child-dob">Date of Birth *</label>
                    <input
                      id="child-dob"
                      type="date"
                      required
                      max={new Date().toISOString().split('T')[0]}
                      value={signupForm.childDateOfBirth}
                      onChange={(e) => setSignupForm({ ...signupForm, childDateOfBirth: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="child-allergies">Allergies *</label>
                    <input
                      id="child-allergies"
                      type="text"
                      required
                      placeholder="e.g., Peanuts, Penicillin, or 'None'"
                      value={signupForm.childAllergies}
                      onChange={(e) => setSignupForm({ ...signupForm, childAllergies: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary btn-full">Create Account</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

// Admin Login Page - Admin Only, Separate URL
function AdminLoginPage({ onLogin, onBack }) {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const adminEmailRef = useRef(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    await onLogin({ email: formData.email, password: formData.password })
  }

  useEffect(() => {
    if (adminEmailRef.current) {
      adminEmailRef.current.focus()
    }
  }, [])

  return (
    <div className="landing-page admin-landing">
      <div className="auth-wrapper">
        <div className="auth-info-panel">
          <span className="welcome-badge admin">Admin Portal</span>
          <h2 className="auth-heading">Lead the clinic with clarity</h2>
          <p className="auth-copy">
            Sign in to review patient updates, log consultations, and coordinate appointments across the clinic.
          </p>
          <ul className="feature-list">
            <li>At-a-glance patient dashboards</li>
            <li>Streamlined appointment coordination</li>
            <li>Complete vaccination history tracking</li>
          </ul>
          <p className="auth-note" style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#666' }}>
            For patient access, please use the Patient Portal.
          </p>
        </div>
        <div className="auth-card">
          <form className="auth-form" onSubmit={handleLogin}>
            <h2>Administrator Login</h2>
            <p className="auth-subtitle">Access restricted to authorized clinic staff only.</p>
            <div className="form-group">
              <label htmlFor="admin-email">Email *</label>
              <input
                id="admin-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="admin@clinic.com"
                autoComplete="email"
                ref={adminEmailRef}
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-password">Password *</label>
              <input
                id="admin-password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter admin password"
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="btn-primary btn-full">Log In</button>
          </form>
        </div>
      </div>
    </div>
  )
}

// Patient Dashboard
function PatientDashboard({ currentUser, patients, appointments, setAppointments, healthSubmissions, setHealthSubmissions, notifications, setNotifications, userAccounts, onAddAppointment, onAddHealthSubmission, onLogout, calculateAge, vaccineSchedules, dataLoading }) {
  const [activeTab, setActiveTab] = useState('profile')
  const userChildren = currentUser.children || []

  // Get appointments for all user's children
  const userAppointments = appointments.filter(apt => {
    const aptPatientId = apt.patientId?._id || apt.patientId || apt.patientId
    return userChildren.some(child => {
      const childId = child._id || child.id
      return childId === aptPatientId || childId === apt.patientId
    })
  })

  // For now, show first child (can be extended to support multiple children)
  // Always get the latest patient data from the API to ensure we have valid _id
  let selectedChild = userChildren[0]
  
  // If we have children, try to find the matching patient in the patients array (from API)
  // This ensures we always have the latest data with proper _id
  if (selectedChild && patients.length > 0) {
    const matchingPatient = patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      const childId = selectedChild._id?.toString?.() || selectedChild._id || selectedChild.id?.toString?.() || selectedChild.id
      return pId === childId || pId?.toString() === childId?.toString()
    })
    
    if (matchingPatient) {
      selectedChild = matchingPatient
    }
  }

  const handleAddAppointment = async (appointmentData) => {
    try {
      // Debug logging
      console.log('handleAddAppointment called:', {
        selectedChild,
        userChildren,
        patients: patients.slice(0, 2).map(p => ({ _id: p._id, id: p.id, name: p.name }))
      })
      
      // Always use the selectedChild's _id as the source of truth
      // First, try to get patient from the patients array (from API) to ensure we have the latest data
      const patientFromAPI = patients.find(p => {
        const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
        const sId = selectedChild?._id?.toString?.() || selectedChild?._id || selectedChild?.id?.toString?.() || selectedChild?.id
        return pId === sId || pId?.toString() === sId?.toString()
      })
      
      // Use patient from API if available, otherwise use selectedChild
      const patientToUse = patientFromAPI || selectedChild
      
      if (!patientToUse) {
        console.error('No patient found:', { selectedChild, patients: patients.length })
        throw new Error('Patient not found. Please refresh the page and try again.')
      }
      
      // Get patientId - prioritize _id, convert to string
      let patientId = patientToUse._id
      
      // Convert to string if it's an ObjectId object
      if (patientId && typeof patientId === 'object') {
        if (patientId.toString) {
          patientId = patientId.toString()
        } else if (patientId._id) {
          patientId = patientId._id
        }
      }
      
      // If _id is not valid, try id but only if it's a valid ObjectId string
      if (!patientId || typeof patientId !== 'string' || patientId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(patientId)) {
        const altId = patientToUse.id
        if (altId) {
          // Convert to string if it's an object
          const altIdStr = typeof altId === 'object' && altId.toString ? altId.toString() : altId
          // Only use if it's a valid 24-char hex string
          if (typeof altIdStr === 'string' && altIdStr.length === 24 && /^[0-9a-fA-F]{24}$/.test(altIdStr)) {
            patientId = altIdStr
          }
        }
      }
      
      // Final validation - must be 24-character hex string
      if (!patientId || typeof patientId !== 'string' || patientId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(patientId)) {
        console.error('Invalid patientId after all attempts:', {
          patientId,
          patientToUse: {
            _id: patientToUse._id,
            id: patientToUse.id,
            name: patientToUse.name
          },
          selectedChild: {
            _id: selectedChild?._id,
            id: selectedChild?.id,
            name: selectedChild?.name
          },
          patientsSample: patients.slice(0, 3).map(p => ({ 
            _id: p._id, 
            id: p.id, 
            name: p.name,
            accountId: p.accountId 
          }))
        })
        throw new Error(`Invalid patient ID format. Got: ${patientId} (type: ${typeof patientId}, length: ${patientId?.length}). Please refresh the page and try again.`)
      }
      
      console.log('Using patientId:', patientId)
      await onAddAppointment({
        ...appointmentData,
        patientId: patientId
      })
    } catch (error) {
      console.error('Appointment creation error:', error)
      alert('Failed to create appointment: ' + error.message)
    }
  }

  if (!selectedChild) {
    return (
      <div className="app">
        <header className="app-header">
          <div className="header-content">
            <h1>🏥 KiddoCare Clinic - Patient Dashboard</h1>
            <button className="logout-btn" onClick={onLogout}>Logout</button>
          </div>
        </header>
        <main className="app-main">
          <div className="tab-content">
            <p className="empty-state">No child profile found.</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🏥 KiddoCare Clinic - Patient Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {currentUser.guardianName}</span>
            <button className="logout-btn" onClick={onLogout}>Logout</button>
          </div>
        </div>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'profile' ? 'active' : ''}
            onClick={() => setActiveTab('profile')}
          >
            Child Profile
          </button>
          <button 
            className={activeTab === 'vaccinations' ? 'active' : ''}
            onClick={() => setActiveTab('vaccinations')}
          >
            Vaccination Schedule
          </button>
          <button 
            className={activeTab === 'consultations' ? 'active' : ''}
            onClick={() => setActiveTab('consultations')}
          >
            Consultation History
          </button>
          <button 
            className={activeTab === 'appointments' ? 'active' : ''}
            onClick={() => setActiveTab('appointments')}
          >
            Book Appointment
          </button>
          <button 
            className={activeTab === 'health-input' ? 'active' : ''}
            onClick={() => setActiveTab('health-input')}
          >
            Health Input Form
          </button>
        </nav>
      </header>

      <main className="app-main">
        {activeTab === 'profile' && (
          <PatientProfileTab patient={selectedChild} calculateAge={calculateAge} />
        )}

        {activeTab === 'vaccinations' && (
          <PatientVaccinationsTab patient={selectedChild} />
        )}

        {activeTab === 'consultations' && (
          <PatientConsultationsTab patient={selectedChild} />
        )}

        {activeTab === 'appointments' && (
          <PatientAppointmentsTab
            patient={selectedChild}
            appointments={userAppointments.filter(a => {
              const aptPatientId = a.patientId?._id || a.patientId
              // Always use _id first, convert to string for comparison
              const childId = selectedChild._id?.toString?.() || selectedChild._id || selectedChild.id?.toString?.() || selectedChild.id
              const aptId = aptPatientId?.toString?.() || aptPatientId
              return aptId === childId
            })}
            onAddAppointment={handleAddAppointment}
          />
        )}

        {activeTab === 'health-input' && (
          <HealthInputTab
            patient={selectedChild}
            guardianName={currentUser.guardianName}
            contactNumber={
              userAccounts.find(acc => acc.id === currentUser.accountId)?.contactNumber || 
              userAccounts.find(acc => acc._id?.toString() === currentUser.accountId?.toString())?.contactNumber ||
              patients.find(p => p.accountId === currentUser.accountId)?.contactNumber ||
              patients.find(p => p._id?.toString() === selectedChild?._id?.toString() || p.id === selectedChild?.id)?.contactNumber ||
              selectedChild?.contactNumber ||
              ''
            }
            healthSubmissions={healthSubmissions}
            setHealthSubmissions={setHealthSubmissions}
            notifications={notifications}
            setNotifications={setNotifications}
            onAddHealthSubmission={onAddHealthSubmission}
            calculateAge={calculateAge}
          />
        )}
      </main>
    </div>
  )
}

// Patient Profile Tab
function PatientProfileTab({ patient, calculateAge }) {
  const age = calculateAge(patient.dateOfBirth)
  
  return (
    <div className="tab-content">
      <h2>{patient.name}'s Profile</h2>
      <div className="patient-profile-view">
        <div className="profile-section">
          <h3>Personal Information</h3>
          <div className="profile-info-grid">
            <div><strong>Name:</strong> {patient.name}</div>
            <div><strong>Age:</strong> {age} {age === 1 ? 'year' : 'years'} old</div>
            <div><strong>Date of Birth:</strong> {patient.dateOfBirth}</div>
            <div><strong>Sex:</strong> {patient.sex}</div>
            <div><strong>Parent/Guardian:</strong> {patient.parentName}</div>
            <div><strong>Contact Number:</strong> {patient.contactNumber}</div>
          </div>
        </div>
        <div className="profile-section">
          <h3>Allergies</h3>
          <div className="allergy-info">
            <span className="allergy-warning">{patient.allergies}</span>
          </div>
        </div>
        <div className="profile-section">
          <h3>Medical Records Summary</h3>
          <div className="summary-stats">
            <div className="stat-card">
              <div className="stat-number">{patient.consultations.length}</div>
              <div className="stat-label">Consultations</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{patient.vaccinations.length}</div>
              <div className="stat-label">Vaccinations</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Patient Vaccinations Tab
function PatientVaccinationsTab({ patient }) {
  return (
    <div className="tab-content">
      <h2>Vaccination Schedule</h2>
      {patient.vaccinations.length === 0 ? (
        <p className="empty-state">No vaccination records yet.</p>
      ) : (
        <div className="vaccination-timeline">
          <div className="timeline">
            {patient.vaccinations
              .sort((a, b) => new Date(a.dateAdministered) - new Date(b.dateAdministered))
              .map(vaccination => (
                <div key={vaccination.id} className="timeline-item">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <div className="vaccine-name">{vaccination.vaccineName}</div>
                    <div className="vaccine-date">Administered: {vaccination.dateAdministered}</div>
                    <div className={`vaccine-status status-${vaccination.status.toLowerCase()}`}>
                      Status: {vaccination.status}
                    </div>
                    {vaccination.nextDoseDate && (
                      <div className="next-dose">
                        Next Dose: {vaccination.nextDoseDate} <span className="pending-badge">Pending</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Patient Consultations Tab
function PatientConsultationsTab({ patient }) {
  return (
    <div className="tab-content">
      <h2>Consultation History</h2>
      {patient.consultations.length === 0 ? (
        <p className="empty-state">No consultation records yet.</p>
      ) : (
        <div className="consultation-history">
          {patient.consultations
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map(consultation => (
              <div key={consultation.id} className="consultation-card">
                <div className="consultation-date">{consultation.date}</div>
                <div className="consultation-details">
                  <p><strong>Symptoms/Reason:</strong> {consultation.symptoms}</p>
                  <p><strong>Diagnosis:</strong> {consultation.diagnosis}</p>
                  <p><strong>Prescription/Notes:</strong> {consultation.prescription}</p>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

// Patient Appointments Tab
function PatientAppointmentsTab({ patient, appointments, onAddAppointment }) {
  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [formData, setFormData] = useState({
    date: '',
    time: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    // Get patientId - prioritize _id, convert to string if needed
    let patientId = patient._id
    
    // Convert to string if it's an ObjectId object
    if (patientId && typeof patientId === 'object' && patientId.toString) {
      patientId = patientId.toString()
    }
    
    // If _id is not valid ObjectId string, try id but only if it's valid
    if (!patientId || typeof patientId !== 'string' || patientId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(patientId)) {
      const altId = patient.id
      // Only use id if it's a valid 24-char hex string
      if (altId && typeof altId === 'string' && altId.length === 24 && /^[0-9a-fA-F]{24}$/.test(altId)) {
        patientId = altId
      } else if (altId && typeof altId === 'object' && altId.toString) {
        // Try converting if it's an object
        const converted = altId.toString()
        if (converted.length === 24 && /^[0-9a-fA-F]{24}$/.test(converted)) {
          patientId = converted
        }
      }
    }
    
    // Final check - must be valid ObjectId
    if (!patientId || typeof patientId !== 'string' || patientId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(patientId)) {
      console.error('Invalid patient ID in PatientAppointmentsTab:', patient)
      alert('Error: Invalid patient ID. Please refresh the page and try again.')
      return
    }
    
    onAddAppointment({
      patientId: patientId,
      ...formData
    })
    setFormData({
      date: '',
      time: ''
    })
    setShowAddAppointment(false)
  }

  const sortedAppointments = [...appointments].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`)
    const dateB = new Date(`${b.date}T${b.time}`)
    return dateA - dateB
  })

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Book Appointment</h2>
        <button className="btn-primary" onClick={() => setShowAddAppointment(!showAddAppointment)}>
          {showAddAppointment ? 'Cancel' : '+ Schedule Appointment'}
        </button>
      </div>

      {showAddAppointment && (
        <form className="appointment-form" onSubmit={handleSubmit}>
          <h3>Schedule New Appointment</h3>
          <p className="form-note">Schedule an appointment with the pediatrician.</p>
          <div className="form-grid">
            <div>
              <label>Date *</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label>Time *</label>
              <input
                type="time"
                required
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">Schedule Appointment</button>
        </form>
      )}

      <div className="appointments-list">
        <h3>Your Appointments</h3>
        {sortedAppointments.length === 0 ? (
          <p className="empty-state">No appointments scheduled. Schedule your first appointment!</p>
        ) : (
          sortedAppointments.map(appointment => (
            <div key={appointment.id} className="appointment-card">
              <div className="appointment-info">
                <p><strong>Date:</strong> {appointment.date}</p>
                <p><strong>Time:</strong> {appointment.time}</p>
                <p><strong>Status:</strong> <span className={`status-${appointment.status}`}>{appointment.status}</span></p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// Health Input Form Tab
function HealthInputTab({ patient, guardianName, contactNumber, healthSubmissions, setHealthSubmissions, notifications, setNotifications, onAddHealthSubmission, calculateAge }) {
  // Check if contactNumber is missing or empty
  const hasContactNumber = contactNumber && contactNumber.trim() !== ''
  const [formData, setFormData] = useState({
    symptoms: '',
    duration: '',
    medicalHistory: '',
    contactNumber: contactNumber || '', // Add contactNumber to form state
    files: []
  })
  const [submitted, setSubmitted] = useState(false)
  const [submissionId, setSubmissionId] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    setFormData({ ...formData, files: [...formData.files, ...files] })
  }

  const removeFile = (index) => {
    setFormData({
      ...formData,
      files: formData.files.filter((_, i) => i !== index)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      // Ensure we use MongoDB _id, not numeric id
      let patientId = patient._id || patient.id
      
      // Convert to string if it's an ObjectId object
      if (patientId && typeof patientId === 'object' && patientId.toString) {
        patientId = patientId.toString()
      }
      
      // Validate it's a valid MongoDB ObjectId (24-character hex string)
      if (!patientId || (typeof patientId !== 'string') || (patientId.length !== 24 && !/^[0-9a-fA-F]{24}$/.test(patientId))) {
        // If it's a number or invalid format, try to get _id from patient object
        if (patient._id) {
          patientId = typeof patient._id === 'string' ? patient._id : patient._id.toString()
        } else {
          throw new Error('Invalid patient ID. Please refresh the page and try again.')
        }
      }
      
      // Get contactNumber with fallbacks - check formData first, then props, then patient
      let finalContactNumber = formData.contactNumber?.trim() || contactNumber?.trim() || patient.contactNumber?.trim() || ''
      
      // Validate required fields
      if (!finalContactNumber || finalContactNumber.trim() === '') {
        throw new Error('Contact number is required. Please enter your contact number below.')
      }
      
      if (!guardianName || guardianName.trim() === '') {
        throw new Error('Guardian name is required.')
      }
      
      const submissionData = {
        patientId: patientId,
        patientName: patient.name,
        guardianName: guardianName.trim(),
        contactNumber: finalContactNumber.trim(),
        symptoms: formData.symptoms,
        duration: formData.duration,
        medicalHistory: formData.medicalHistory,
        files: formData.files.map(file => ({
          name: file.name,
          size: file.size,
          type: file.type,
          url: URL.createObjectURL(file)
        }))
      }
      
      const result = await onAddHealthSubmission(submissionData)
      setSubmissionId(result._id || result.id)
      setSubmitted(true)
      
      // Reset form
      setFormData({
        symptoms: '',
        duration: '',
        medicalHistory: '',
        contactNumber: contactNumber || '', // Keep contactNumber if available
        files: []
      })
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      alert('Failed to submit health form: ' + error.message)
    }
  }

  // Filter submissions by patient ID (handle both _id and id formats)
  const userSubmissions = healthSubmissions.filter(s => {
    if (!s || !patient) return false
    const submissionPatientId = s.patientId?._id || s.patientId?.id || s.patientId
    const currentPatientId = patient._id || patient.id
    // Convert both to strings for comparison
    const subId = submissionPatientId?.toString?.() || submissionPatientId
    const patId = currentPatientId?.toString?.() || currentPatientId
    return subId === patId || subId?.toString() === patId?.toString()
  })

  if (submitted) {
    return (
      <div className="tab-content">
        <div className="submission-success">
          <div className="success-icon">✓</div>
          <h2>Health Information Submitted Successfully!</h2>
          <p>Your child's health information has been submitted to KiddoCare Clinic.</p>
          <div className="review-info">
            <p><strong>Submission ID:</strong> #{submissionId}</p>
            <p><strong>Estimated Review Time:</strong> 24-48 hours</p>
            <p className="info-note">A doctor will review your submission and contact you if needed.</p>
          </div>
          <button className="btn-primary" onClick={() => setSubmitted(false)}>
            Submit Another Form
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="tab-content">
      <h2>Child Health Input Form</h2>
      <p className="form-note">Please fill out this form to submit your child's health information to KiddoCare Clinic.</p>
      
      <form className="health-input-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Child Information</h3>
          <div className="form-grid">
            <div>
              <label>Child's Name</label>
              <input type="text" value={patient.name} disabled />
            </div>
            <div>
              <label>Age</label>
              <input type="text" value={`${calculateAge(patient.dateOfBirth)} years old`} disabled />
            </div>
            <div>
              <label>Gender</label>
              <input type="text" value={patient.sex} disabled />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Contact Information</h3>
          <div className="form-group">
            <label htmlFor="guardian-name-display">Guardian Name</label>
            <input type="text" value={guardianName || 'Not provided'} disabled />
          </div>
          <div className="form-group">
            <label htmlFor="contact-number">Contact Number *</label>
            <input
              id="contact-number"
              type="tel"
              required
              placeholder="Enter your contact number (e.g., 09123456789)"
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
            />
            {!hasContactNumber && (
              <p className="form-note" style={{ color: '#d32f2f', fontSize: '0.9em', marginTop: '5px' }}>
                ⚠️ Contact number is required. Please enter your contact number above.
              </p>
            )}
          </div>
        </div>

        <div className="form-section">
          <h3>Health Information</h3>
          <div className="form-group">
            <label htmlFor="symptoms">Symptoms / Sickness Description *</label>
            <textarea
              id="symptoms"
              required
              rows="5"
              placeholder="Describe your child's symptoms or sickness in detail..."
              value={formData.symptoms}
              onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="duration">Duration of Symptoms *</label>
            <input
              id="duration"
              type="text"
              required
              placeholder="e.g., 3 days, 1 week, 2 hours"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="medical-history">Medical History (Optional)</label>
            <textarea
              id="medical-history"
              rows="4"
              placeholder="Any relevant medical history, previous conditions, medications, etc."
              value={formData.medicalHistory}
              onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Upload Files (Optional)</h3>
          <p className="form-note">You can upload images, reports, or any relevant documents.</p>
          <div className="file-upload-area">
            <label htmlFor="file-upload" className="file-upload-label">
              <input
                ref={fileInputRef}
                id="file-upload"
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx"
                onChange={handleFileChange}
                className="file-input-hidden"
              />
              <div className="file-upload-button">
                <span className="file-upload-icon">📎</span>
                <span>Choose Files or Drag & Drop</span>
              </div>
            </label>
            {formData.files.length > 0 && (
              <div className="file-list">
                <h4>Selected Files:</h4>
                {formData.files.map((file, index) => (
                  <div key={index} className="file-item">
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">({(file.size / 1024).toFixed(2)} KB)</span>
                    <button
                      type="button"
                      className="btn-danger-small"
                      onClick={() => removeFile(index)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button type="submit" className="btn-primary btn-full">Submit to KiddoCare Clinic</button>
      </form>

      {userSubmissions.length > 0 && (
        <div className="submission-history">
          <h3>Your Previous Submissions</h3>
          {userSubmissions
            .sort((a, b) => new Date(b.submittedAt || b.createdAt) - new Date(a.submittedAt || a.createdAt))
            .map(submission => {
              const submissionId = submission._id || submission.id
              return (
                <div key={submissionId} className="submission-card">
                  <div className="submission-header">
                    <span className="submission-id">Submission #{submissionId}</span>
                    <span className={`status-badge status-${submission.status}`}>
                      {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                    </span>
                  </div>
                  <div className="submission-details">
                    <p><strong>Submitted:</strong> {new Date(submission.submittedAt || submission.createdAt).toLocaleString()}</p>
                    <p><strong>Symptoms:</strong> {submission.symptoms}</p>
                    <p><strong>Duration:</strong> {submission.duration}</p>
                    {submission.medicalHistory && (
                      <p><strong>Medical History:</strong> {submission.medicalHistory}</p>
                    )}
                    {submission.files && submission.files.length > 0 && (
                      <div className="submission-files">
                        <strong>Files:</strong>
                        <ul>
                          {submission.files.map((file, idx) => (
                            <li key={idx}>
                              <a href={file.url} target="_blank" rel="noopener noreferrer">
                                {file.name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {submission.reviewedAt && (
                      <p className="reviewed-info">
                        <strong>Reviewed:</strong> {new Date(submission.reviewedAt).toLocaleString()}
                        {submission.reviewedBy && ` by ${submission.reviewedBy}`}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
        </div>
      )}
    </div>
  )
}

// Admin Dashboard Component
function AdminDashboard({ 
  patients, 
  setPatients, 
  appointments, 
  setAppointments, 
  healthSubmissions, 
  setHealthSubmissions, 
  notifications, 
  setNotifications,
  onAddPatient,
  onUpdatePatient,
  onDeletePatient,
  onAddConsultation,
  onAddVaccination,
  onAddAppointment,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onMarkSubmissionAsReviewed,
  onMarkNotificationAsRead,
  onMarkAllNotificationsAsRead,
  onLogout, 
  calculateAge, 
  vaccineSchedules,
  dataLoading
}) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [searchQuery, setSearchQuery] = useState('')

  const today = new Date().toISOString().split('T')[0]
  const todayConsultations = patients.reduce((count, p) => 
    count + (p.consultations || []).filter(c => c.date === today).length, 0
  )
  // Count all appointments for today (handle both string dates and Date objects)
  const todayAppointments = appointments.filter(a => {
    const aptDate = a.date?.toString?.() || a.date
    return aptDate === today || aptDate?.split('T')[0] === today
  }).length

  // Check for overdue vaccinations
  const overdueVaccinations = patients.flatMap(patient => 
    (patient.vaccinations || [])
      .filter(v => v.nextDoseDate && new Date(v.nextDoseDate) < new Date())
      .map(v => ({ patient, vaccination: v }))
  )

  // Patient Management (using API)
  const handleAddPatient = async (patientData) => {
    try {
      await onAddPatient(patientData)
    } catch (error) {
      alert('Failed to add patient: ' + error.message)
    }
  }

  const handleUpdatePatient = async (id, updates) => {
    try {
      const patientId = id._id || id
      await onUpdatePatient(patientId, updates)
    } catch (error) {
      alert('Failed to update patient: ' + error.message)
    }
  }

  const handleDeletePatient = async (id) => {
    try {
      const patientId = id._id || id
      await onDeletePatient(patientId)
    } catch (error) {
      alert('Failed to delete patient: ' + error.message)
    }
  }

  // Consultation Management (using API)
  const handleAddConsultation = async (patientId, consultationData) => {
    try {
      const pid = patientId._id || patientId
      await onAddConsultation(pid, {
        date: new Date().toISOString().split('T')[0],
        ...consultationData
      })
    } catch (error) {
      alert('Failed to add consultation: ' + error.message)
    }
  }

  // Vaccination Management (using API)
  const handleAddVaccination = async (patientId, vaccinationData) => {
    try {
      const schedule = vaccineSchedules[vaccinationData.vaccineName]
      let nextDoseDate = null
      
      if (schedule && schedule.interval) {
        const adminDate = new Date(vaccinationData.dateAdministered)
        adminDate.setDate(adminDate.getDate() + schedule.interval)
        nextDoseDate = adminDate.toISOString().split('T')[0]
      }

      const vaccination = {
        ...vaccinationData,
        nextDoseDate,
        status: 'Completed'
      }

      const pid = patientId._id || patientId
      await onAddVaccination(pid, vaccination)
    } catch (error) {
      alert('Failed to add vaccination: ' + error.message)
    }
  }

  // Appointment Management (using API)
  const handleAddAppointment = async (appointmentData) => {
    try {
      await onAddAppointment({
        ...appointmentData,
        patientId: appointmentData.patientId?._id || appointmentData.patientId,
        status: 'scheduled'
      })
    } catch (error) {
      alert('Failed to add appointment: ' + error.message)
    }
  }

  const handleUpdateAppointmentStatus = async (id, status) => {
    try {
      const appointmentId = id._id || id
      await onUpdateAppointmentStatus(appointmentId, status)
    } catch (error) {
      alert('Failed to update appointment: ' + error.message)
    }
  }

  const handleDeleteAppointment = async (id) => {
    try {
      const appointmentId = id._id || id
      await onDeleteAppointment(appointmentId)
    } catch (error) {
      alert('Failed to delete appointment: ' + error.message)
    }
  }

  // Search functionality
  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.contactNumber.includes(searchQuery)
  )

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🏥 KiddoCare Clinic - Admin Dashboard</h1>
          <div className="header-actions">
            <NotificationsBell 
              notifications={notifications} 
              setNotifications={setNotifications}
              onMarkAsRead={onMarkNotificationAsRead}
              onMarkAllAsRead={onMarkAllNotificationsAsRead}
            />
            <button className="logout-btn" onClick={onLogout}>Logout</button>
          </div>
        </div>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={activeTab === 'patients' ? 'active' : ''}
            onClick={() => setActiveTab('patients')}
          >
            Patients
          </button>
          <button 
            className={activeTab === 'consultations' ? 'active' : ''}
            onClick={() => setActiveTab('consultations')}
          >
            Consultations
          </button>
          <button 
            className={activeTab === 'vaccinations' ? 'active' : ''}
            onClick={() => setActiveTab('vaccinations')}
          >
            Vaccinations
          </button>
          <button 
            className={activeTab === 'appointments' ? 'active' : ''}
            onClick={() => setActiveTab('appointments')}
          >
            Appointments
          </button>
          <button 
            className={activeTab === 'queue' ? 'active' : ''}
            onClick={() => setActiveTab('queue')}
          >
            Queue / Waiting Room
          </button>
          <button 
            className={activeTab === 'health-submissions' ? 'active' : ''}
            onClick={() => setActiveTab('health-submissions')}
          >
            Health Submissions
          </button>
        </nav>
      </header>

      <main className="app-main">
        {activeTab === 'dashboard' && (
          <AdminDashboardTab
            patients={patients}
            appointments={appointments}
            todayConsultations={todayConsultations}
            todayAppointments={todayAppointments}
            overdueVaccinations={overdueVaccinations}
            healthSubmissions={healthSubmissions}
          />
        )}

        {activeTab === 'patients' && (
          <PatientsTab
            patients={filteredPatients}
            allPatients={patients}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onAddPatient={handleAddPatient}
            onDeletePatient={handleDeletePatient}
            calculateAge={calculateAge}
          />
        )}

        {activeTab === 'consultations' && (
          <ConsultationsTab
            patients={patients}
            onAddConsultation={handleAddConsultation}
            calculateAge={calculateAge}
          />
        )}

        {activeTab === 'vaccinations' && (
          <VaccinationsTab
            patients={patients}
            onAddVaccination={handleAddVaccination}
            vaccineSchedules={vaccineSchedules}
            calculateAge={calculateAge}
          />
        )}

        {activeTab === 'appointments' && (
          <AppointmentsTab
            appointments={appointments}
            patients={patients}
            onAddAppointment={handleAddAppointment}
            onDeleteAppointment={handleDeleteAppointment}
            calculateAge={calculateAge}
          />
        )}

        {activeTab === 'queue' && (
          <QueueTab
            appointments={appointments}
            patients={patients}
            onUpdateStatus={handleUpdateAppointmentStatus}
            calculateAge={calculateAge}
          />
        )}

        {activeTab === 'health-submissions' && (
          <HealthSubmissionsTab
            healthSubmissions={healthSubmissions}
            setHealthSubmissions={setHealthSubmissions}
            patients={patients}
            appointments={appointments}
            setAppointments={setAppointments}
            onMarkAsReviewed={onMarkSubmissionAsReviewed}
            onScheduleAppointment={handleAddAppointment}
            calculateAge={calculateAge}
          />
        )}
      </main>
    </div>
  )
}

// Notifications Bell Component
function NotificationsBell({ notifications, setNotifications, onMarkAsRead, onMarkAllAsRead }) {
  const [showNotifications, setShowNotifications] = useState(false)
  const unreadCount = notifications.filter(n => !n.read).length

  const unreadNotifications = notifications.filter(n => !n.read).slice(0, 10)

  return (
    <div className="notifications-container">
      <button 
        className="notifications-bell-btn"
        onClick={() => setShowNotifications(!showNotifications)}
        aria-label="Notifications"
      >
        🔔
        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
      </button>
      
      {showNotifications && (
        <div className="notifications-dropdown">
          <div className="notifications-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button className="mark-all-read-btn" onClick={onMarkAllAsRead}>
                Mark all as read
              </button>
            )}
          </div>
          <div className="notifications-list">
            {unreadNotifications.length === 0 ? (
              <div className="no-notifications">No new notifications</div>
            ) : (
              unreadNotifications.map(notification => {
                const notificationId = notification._id || notification.id
                return (
                  <div 
                    key={notificationId} 
                    className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                    onClick={() => onMarkAsRead(notificationId)}
                  >
                    <div className="notification-icon">
                      {notification.type === 'new_patient' && '👤'}
                      {notification.type === 'patient_login' && '🔐'}
                      {notification.type === 'health_submission' && '🏥'}
                      {notification.type === 'new_appointment' && '📅'}
                    </div>
                    <div className="notification-content">
                      <p className="notification-message">{notification.message}</p>
                      <span className="notification-time">
                        {new Date(notification.timestamp || notification.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Admin Dashboard Tab (Stats)
function AdminDashboardTab({ patients, appointments, todayConsultations, todayAppointments, overdueVaccinations, healthSubmissions }) {
  const pendingSubmissions = healthSubmissions.filter(s => s.status === 'submitted').length
  
  return (
    <div className="tab-content">
      <h2>Dashboard Overview</h2>
      <div className="dashboard-stats">
        <div className="stat-card-large">
          <div className="stat-icon">👥</div>
          <div className="stat-number">{patients.length}</div>
          <div className="stat-label">Total Patients</div>
        </div>
        <div className="stat-card-large">
          <div className="stat-icon">📅</div>
          <div className="stat-number">{todayAppointments}</div>
          <div className="stat-label">Appointments Today</div>
        </div>
        <div className="stat-card-large">
          <div className="stat-icon">📋</div>
          <div className="stat-number">{todayConsultations}</div>
          <div className="stat-label">Consultations Today</div>
        </div>
        <div className="stat-card-large">
          <div className="stat-icon">🏥</div>
          <div className="stat-number">{pendingSubmissions}</div>
          <div className="stat-label">Pending Health Submissions</div>
        </div>
        <div className="stat-card-large alert">
          <div className="stat-icon">⚠️</div>
          <div className="stat-number">{overdueVaccinations.length}</div>
          <div className="stat-label">Overdue Vaccinations</div>
        </div>
      </div>

      {overdueVaccinations.length > 0 && (
        <div className="alert-section">
          <h3>⚠️ Vaccination Alerts</h3>
          <div className="alert-list">
            {overdueVaccinations.map((item, index) => (
              <div key={index} className="alert-item">
                <div className="alert-patient">{item.patient.name}</div>
                <div className="alert-vaccine">{item.vaccination.vaccineName}</div>
                <div className="alert-date">Next dose was due: {item.vaccination.nextDoseDate}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Import existing tab components (keeping the same implementations)
// PatientsTab, ConsultationsTab, VaccinationsTab, AppointmentsTab, QueueTab
// ... (keeping all the existing tab components from before)

function PatientsTab({ patients, allPatients, searchQuery, setSearchQuery, onAddPatient, onDeletePatient, calculateAge }) {
  const [showAddPatient, setShowAddPatient] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    sex: '',
    dateOfBirth: '',
    parentName: '',
    contactNumber: '',
    allergies: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onAddPatient(formData)
    setFormData({
      name: '',
      sex: '',
      dateOfBirth: '',
      parentName: '',
      contactNumber: '',
      allergies: ''
    })
    setShowAddPatient(false)
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Patient Records</h2>
        <button className="btn-primary" onClick={() => setShowAddPatient(!showAddPatient)}>
          {showAddPatient ? 'Cancel' : '+ Add Patient'}
        </button>
      </div>

      {showAddPatient && (
        <form className="patient-form" onSubmit={handleSubmit}>
          <h3>New Patient (Child Profile)</h3>
          <div className="form-grid">
            <div>
              <label>Child's Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label>Sex *</label>
              <select
                required
                value={formData.sex}
                onChange={(e) => setFormData({...formData, sex: e.target.value})}
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label>Date of Birth *</label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
              />
            </div>
            <div>
              <label>Parent/Guardian Name *</label>
              <input
                type="text"
                required
                value={formData.parentName}
                onChange={(e) => setFormData({...formData, parentName: e.target.value})}
              />
            </div>
            <div>
              <label>Contact Number *</label>
              <input
                type="tel"
                required
                value={formData.contactNumber}
                onChange={(e) => setFormData({...formData, contactNumber: e.target.value})}
              />
            </div>
            <div>
              <label>Allergies *</label>
              <input
                type="text"
                required
                placeholder="e.g., Peanuts, Penicillin, or 'None'"
                value={formData.allergies}
                onChange={(e) => setFormData({...formData, allergies: e.target.value})}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">Add Patient</button>
        </form>
      )}

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by child name, parent name, or contact number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="patients-list">
        {patients.length === 0 ? (
          <p className="empty-state">
            {searchQuery ? 'No patients found matching your search.' : 'No patients yet. Add your first patient!'}
          </p>
        ) : (
          patients.map(patient => {
            const age = calculateAge(patient.dateOfBirth)
            const patientId = patient._id || patient.id
            return (
              <div key={patientId} className="patient-card">
                <div className="patient-info">
                  <h3>{patient.name}</h3>
                  <p><strong>Age:</strong> {age} {age === 1 ? 'year' : 'years'} old (DOB: {patient.dateOfBirth})</p>
                  <p><strong>Sex:</strong> {patient.sex}</p>
                  <p><strong>Parent/Guardian:</strong> {patient.parentName}</p>
                  <p><strong>Contact:</strong> {patient.contactNumber}</p>
                  <p><strong>Allergies:</strong> <span className="allergy-warning">{patient.allergies}</span></p>
                  <p><strong>Consultations:</strong> {patient.consultations.length} | <strong>Vaccinations:</strong> {patient.vaccinations.length}</p>
                </div>
                <div className="patient-actions">
                  <button 
                    className="btn-danger"
                    onClick={() => onDeletePatient(patient._id || patient.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

function ConsultationsTab({ patients, onAddConsultation, calculateAge }) {
  const [showAddConsultation, setShowAddConsultation] = useState(false)
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [viewPatientId, setViewPatientId] = useState(null)
  const [formData, setFormData] = useState({
    symptoms: '',
    diagnosis: '',
    prescription: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const patient = patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      return pId === selectedPatientId || pId?.toString() === selectedPatientId?.toString()
    })
    if (!patient) {
      alert('Please select a valid patient')
      return
    }
    const patientId = patient._id || patient.id
    onAddConsultation(patientId, formData)
    setFormData({
      symptoms: '',
      diagnosis: '',
      prescription: ''
    })
    setShowAddConsultation(false)
    setSelectedPatientId('')
  }

  const selectedPatient = viewPatientId ? patients.find(p => {
    const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
    const vId = viewPatientId?.toString?.() || viewPatientId
    return pId === vId || pId?.toString() === vId?.toString()
  }) : null

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Consultation Records</h2>
        <button className="btn-primary" onClick={() => setShowAddConsultation(!showAddConsultation)}>
          {showAddConsultation ? 'Cancel' : '+ New Consultation'}
        </button>
      </div>

      {showAddConsultation && (
        <form className="consultation-form" onSubmit={handleSubmit}>
          <h3>New Consultation</h3>
          <div className="form-grid">
            <div>
              <label>Select Child Patient *</label>
              <select
                required
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
              >
                <option value="">Select a patient</option>
                {patients.map(patient => {
                  const age = calculateAge(patient.dateOfBirth)
                  const patientId = patient._id?.toString?.() || patient._id || patient.id?.toString?.() || patient.id
                  return (
                    <option key={patientId} value={patientId}>
                      {patient.name} ({age} {age === 1 ? 'year' : 'years'} old)
                    </option>
                  )
                })}
              </select>
            </div>
          </div>
          <div className="form-grid">
            <div>
              <label>Symptoms / Reason for Visit *</label>
              <textarea
                required
                placeholder="Describe symptoms or reason for visit..."
                value={formData.symptoms}
                onChange={(e) => setFormData({...formData, symptoms: e.target.value})}
                rows="3"
              />
            </div>
            <div>
              <label>Diagnosis *</label>
              <textarea
                required
                placeholder="Enter diagnosis..."
                value={formData.diagnosis}
                onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                rows="3"
              />
            </div>
            <div>
              <label>Prescription / Doctor's Notes *</label>
              <textarea
                required
                placeholder="Enter prescription and notes..."
                value={formData.prescription}
                onChange={(e) => setFormData({...formData, prescription: e.target.value})}
                rows="4"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">Save Consultation</button>
        </form>
      )}

      <div className="consultations-list">
        <h3>View Consultation History</h3>
        <div className="patient-selector">
          <label>Select Patient to View History:</label>
          <select
            value={viewPatientId || ''}
            onChange={(e) => setViewPatientId(e.target.value || null)}
          >
            <option value="">Select a patient</option>
            {patients.map(patient => {
              const patientId = patient._id?.toString?.() || patient._id || patient.id?.toString?.() || patient.id
              return (
                <option key={patientId} value={patientId}>
                  {patient.name}
                </option>
              )
            })}
          </select>
        </div>

        {selectedPatient ? (
          <div className="consultation-history">
            <h4>Consultation History for {selectedPatient.name}</h4>
            {selectedPatient.consultations.length === 0 ? (
              <p className="empty-state">No consultation records yet.</p>
            ) : (
              selectedPatient.consultations
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map(consultation => (
                  <div key={consultation.id} className="consultation-card">
                    <div className="consultation-date">{consultation.date}</div>
                    <div className="consultation-details">
                      <p><strong>Symptoms/Reason:</strong> {consultation.symptoms}</p>
                      <p><strong>Diagnosis:</strong> {consultation.diagnosis}</p>
                      <p><strong>Prescription/Notes:</strong> {consultation.prescription}</p>
                    </div>
                  </div>
                ))
            )}
          </div>
        ) : (
          <p className="empty-state">Select a patient to view consultation history.</p>
        )}
      </div>
    </div>
  )
}

function VaccinationsTab({ patients, onAddVaccination, vaccineSchedules, calculateAge }) {
  const [showAddVaccination, setShowAddVaccination] = useState(false)
  const [viewPatientId, setViewPatientId] = useState(null)
  const [formData, setFormData] = useState({
    patientId: '',
    vaccineName: '',
    dateAdministered: new Date().toISOString().split('T')[0]
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const patient = patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      const formId = formData.patientId?.toString?.() || formData.patientId
      return pId === formId || pId?.toString() === formId?.toString()
    })
    if (!patient) {
      alert('Please select a valid patient')
      return
    }
    const patientId = patient._id || patient.id
    onAddVaccination(patientId, formData)
    setFormData({
      patientId: '',
      vaccineName: '',
      dateAdministered: new Date().toISOString().split('T')[0]
    })
    setShowAddVaccination(false)
  }

  const selectedPatient = viewPatientId ? patients.find(p => {
    const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
    const vId = viewPatientId?.toString?.() || viewPatientId
    return pId === vId || pId?.toString() === vId?.toString()
  }) : null

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Vaccination Log</h2>
        <button className="btn-primary" onClick={() => setShowAddVaccination(!showAddVaccination)}>
          {showAddVaccination ? 'Cancel' : '+ Record Vaccination'}
        </button>
      </div>

      {showAddVaccination && (
        <form className="vaccination-form" onSubmit={handleSubmit}>
          <h3>New Vaccination Record</h3>
          <div className="form-grid">
            <div>
              <label>Select Child Patient *</label>
              <select
                required
                value={formData.patientId}
                onChange={(e) => setFormData({...formData, patientId: e.target.value})}
              >
                <option value="">Select a patient</option>
                {patients.map(patient => {
                  const age = calculateAge(patient.dateOfBirth)
                  const patientId = patient._id?.toString?.() || patient._id || patient.id?.toString?.() || patient.id
                  return (
                    <option key={patientId} value={patientId}>
                      {patient.name} ({age} {age === 1 ? 'year' : 'years'} old)
                    </option>
                  )
                })}
              </select>
            </div>
            <div>
              <label>Vaccine Name *</label>
              <select
                required
                value={formData.vaccineName}
                onChange={(e) => setFormData({...formData, vaccineName: e.target.value})}
              >
                <option value="">Select vaccine</option>
                {Object.keys(vaccineSchedules).map(vaccine => (
                  <option key={vaccine} value={vaccine}>{vaccine}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Date Administered *</label>
              <input
                type="date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={formData.dateAdministered}
                onChange={(e) => setFormData({...formData, dateAdministered: e.target.value})}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">Record Vaccination</button>
        </form>
      )}

      <div className="vaccinations-list">
        <h3>Vaccination Timeline</h3>
        <div className="patient-selector">
          <label>Select Patient to View Timeline:</label>
          <select
            value={viewPatientId || ''}
            onChange={(e) => setViewPatientId(e.target.value || null)}
          >
            <option value="">Select a patient</option>
            {patients.map(patient => {
              const patientId = patient._id?.toString?.() || patient._id || patient.id?.toString?.() || patient.id
              return (
                <option key={patientId} value={patientId}>
                  {patient.name}
                </option>
              )
            })}
          </select>
        </div>

        {selectedPatient ? (
          <div className="vaccination-timeline">
            <h4>Vaccination Timeline for {selectedPatient.name}</h4>
            {selectedPatient.vaccinations.length === 0 ? (
              <p className="empty-state">No vaccination records yet.</p>
            ) : (
              <div className="timeline">
                {selectedPatient.vaccinations
                  .sort((a, b) => new Date(a.dateAdministered) - new Date(b.dateAdministered))
                  .map(vaccination => (
                    <div key={vaccination.id} className="timeline-item">
                      <div className="timeline-marker"></div>
                      <div className="timeline-content">
                        <div className="vaccine-name">{vaccination.vaccineName}</div>
                        <div className="vaccine-date">Administered: {vaccination.dateAdministered}</div>
                        <div className={`vaccine-status status-${vaccination.status.toLowerCase()}`}>
                          Status: {vaccination.status}
                        </div>
                        {vaccination.nextDoseDate && (
                          <div className="next-dose">
                            Next Dose: {vaccination.nextDoseDate} <span className="pending-badge">Pending</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ) : (
          <p className="empty-state">Select a patient to view vaccination timeline.</p>
        )}
      </div>
    </div>
  )
}

function AppointmentsTab({ appointments, patients, onAddAppointment, onDeleteAppointment, calculateAge }) {
  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [formData, setFormData] = useState({
    patientId: '',
    date: '',
    time: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Get the selected patient and ensure we use _id
    const selectedPatient = patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      const formId = formData.patientId?.toString?.() || formData.patientId
      return pId === formId
    })
    
    if (!selectedPatient) {
      alert('Please select a valid patient')
      return
    }
    
    // Get patientId - prioritize _id
    let patientId = selectedPatient._id
    if (patientId && typeof patientId === 'object' && patientId.toString) {
      patientId = patientId.toString()
    }
    if (!patientId || typeof patientId !== 'string' || patientId.length !== 24) {
      const altId = selectedPatient.id
      if (altId && typeof altId === 'string' && altId.length === 24 && /^[0-9a-fA-F]{24}$/.test(altId)) {
        patientId = altId
      } else {
        alert('Invalid patient ID. Please try again.')
        return
      }
    }
    
    onAddAppointment({
      ...formData,
      patientId: patientId
    })
    setFormData({
      patientId: '',
      date: '',
      time: ''
    })
    setShowAddAppointment(false)
  }

  // Show all appointments, not just scheduled ones
  const sortedAppointments = [...appointments]
    .filter(apt => apt.date) // Only filter out appointments without dates
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time || '00:00'}`)
      const dateB = new Date(`${b.date}T${b.time || '00:00'}`)
      return dateA - dateB
    })

  const getPatientName = (patientId) => {
    // Handle different patientId formats (ObjectId, populated object, string)
    let searchId = patientId
    
    // If patientId is a populated object, get the _id
    if (patientId && typeof patientId === 'object' && patientId._id) {
      searchId = patientId._id
    }
    
    // Convert to string for comparison
    if (searchId && typeof searchId === 'object' && searchId.toString) {
      searchId = searchId.toString()
    }
    
    // Find patient by _id or id
    const patient = patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      const searchIdStr = searchId?.toString?.() || searchId
      return pId === searchIdStr
    })
    
    return patient ? patient.name : 'Unknown'
  }

  const groupByDate = (appointments) => {
    return appointments.reduce((acc, apt) => {
      const date = apt.date
      if (!acc[date]) {
        acc[date] = []
      }
      acc[date].push(apt)
      return acc
    }, {})
  }

  const groupedAppointments = groupByDate(sortedAppointments)

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Appointment Scheduling</h2>
        <button className="btn-primary" onClick={() => setShowAddAppointment(!showAddAppointment)}>
          {showAddAppointment ? 'Cancel' : '+ Book Appointment'}
        </button>
      </div>

      {showAddAppointment && (
        <form className="appointment-form" onSubmit={handleSubmit}>
          <h3>Book Follow-up Check-up</h3>
          <div className="form-grid">
            <div>
              <label>Select Child Patient *</label>
              <select
                required
                value={formData.patientId}
                onChange={(e) => setFormData({...formData, patientId: e.target.value})}
              >
                <option value="">Select a patient</option>
                {patients.map(patient => {
                  const age = calculateAge(patient.dateOfBirth)
                  // Use _id if available, otherwise use id
                  const patientId = patient._id?.toString?.() || patient._id || patient.id?.toString?.() || patient.id
                  return (
                    <option key={patientId} value={patientId}>
                      {patient.name} ({age} {age === 1 ? 'year' : 'years'} old)
                    </option>
                  )
                })}
              </select>
            </div>
            <div>
              <label>Date *</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label>Time *</label>
              <input
                type="time"
                required
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">Book Appointment</button>
        </form>
      )}

      <div className="appointments-calendar">
        <h3>All Appointments</h3>
        {sortedAppointments.length === 0 ? (
          <p className="empty-state">No appointments scheduled.</p>
        ) : (
          <div className="calendar-list">
            {Object.keys(groupedAppointments).map(date => (
              <div key={date} className="calendar-day">
                <div className="calendar-date-header">
                  <h4>{new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h4>
                </div>
                <div className="calendar-appointments">
                  {groupedAppointments[date]
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map(appointment => {
                      const appointmentId = appointment._id || appointment.id
                      return (
                        <div key={appointmentId} className="calendar-appointment-item">
                          <div className="appointment-time">{appointment.time}</div>
                          <div className="appointment-patient">{getPatientName(appointment.patientId)}</div>
                          <div className="appointment-status">
                            <span className={`status-${appointment.status || 'scheduled'}`}>{appointment.status || 'scheduled'}</span>
                          </div>
                          <button 
                            className="btn-danger-small"
                            onClick={() => onDeleteAppointment(appointmentId)}
                          >
                            Cancel
                          </button>
                        </div>
                      )
                    })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Queue / Waiting Room Tab
function QueueTab({ appointments, patients, onUpdateStatus, calculateAge }) {
  const today = new Date().toISOString().split('T')[0]
  
  const todayAppointments = appointments
    .filter(apt => apt.date === today)
    .sort((a, b) => {
      const statusOrder = { 'in-progress': 0, 'waiting': 1, 'scheduled': 2, 'completed': 3 }
      const statusDiff = statusOrder[a.status] - statusOrder[b.status]
      if (statusDiff !== 0) return statusDiff
      return a.time.localeCompare(b.time)
    })

  const getPatientName = (patientId) => {
    const pid = patientId?._id || patientId
    const patient = patients.find(p => (p._id || p.id) === pid)
    return patient ? patient.name : 'Unknown'
  }

  const getPatientInfo = (patientId) => {
    // Handle different patientId formats
    let searchId = patientId
    
    // If patientId is a populated object, get the _id
    if (patientId && typeof patientId === 'object' && patientId._id) {
      searchId = patientId._id
    }
    
    // Convert to string for comparison
    if (searchId && typeof searchId === 'object' && searchId.toString) {
      searchId = searchId.toString()
    }
    
    // Find patient by _id or id
    return patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      const searchIdStr = searchId?.toString?.() || searchId
      return pId === searchIdStr
    })
  }

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'scheduled': 'waiting',
      'waiting': 'in-progress',
      'in-progress': 'completed'
    }
    return statusFlow[currentStatus] || currentStatus
  }

  const getStatusButtonText = (status) => {
    const buttonTexts = {
      'scheduled': 'Mark as Waiting',
      'waiting': 'Call Patient (In Progress)',
      'in-progress': 'Mark as Completed',
      'completed': 'Completed'
    }
    return buttonTexts[status] || status
  }

  // Handle Next Patient - Complete current and move next waiting to in-progress
  const handleNextPatient = async () => {
    // Find current in-progress patient
    const currentInProgress = todayAppointments.find(a => a.status === 'in-progress')
    
    if (currentInProgress) {
      const currentId = currentInProgress._id || currentInProgress.id
      
      // Mark current patient as completed
      await onUpdateStatus(currentId, 'completed')
      
      // Find next waiting patient (sorted by time)
      const waitingPatients = todayAppointments
        .filter(a => a.status === 'waiting')
        .sort((a, b) => a.time.localeCompare(b.time))
      
      if (waitingPatients.length > 0) {
        // Move next waiting patient to in-progress
        const nextPatientId = waitingPatients[0]._id || waitingPatients[0].id
        await onUpdateStatus(nextPatientId, 'in-progress')
      }
    }
  }

  // Get current in-progress patient
  const currentInProgressPatient = todayAppointments.find(a => a.status === 'in-progress')
  
  // Get next waiting patient
  const nextWaitingPatient = todayAppointments
    .filter(a => a.status === 'waiting')
    .sort((a, b) => a.time.localeCompare(b.time))[0]

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Queue / Waiting Room</h2>
        <div className="queue-date">
          <strong>Today:</strong> {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {todayAppointments.length === 0 ? (
        <div className="empty-queue">
          <p className="empty-state">No appointments scheduled for today.</p>
        </div>
      ) : (
        <div className="queue-container">
          <div className="queue-stats">
            <div className="stat-item">
              <span className="stat-label">Total:</span>
              <span className="stat-value">{todayAppointments.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Waiting:</span>
              <span className="stat-value waiting-count">
                {todayAppointments.filter(a => a.status === 'waiting').length}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">In Progress:</span>
              <span className="stat-value in-progress-count">
                {todayAppointments.filter(a => a.status === 'in-progress').length}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Completed:</span>
              <span className="stat-value completed-count">
                {todayAppointments.filter(a => a.status === 'completed').length}
              </span>
            </div>
          </div>

          <div className="queue-list">
            {todayAppointments.map((appointment, index) => {
              const appointmentId = appointment._id || appointment.id
              const patient = getPatientInfo(appointment.patientId)
              const age = patient ? calculateAge(patient.dateOfBirth) : null
              const nextStatus = getNextStatus(appointment.status)
              const isCompleted = appointment.status === 'completed'

              return (
                <div 
                  key={appointmentId} 
                  className={`queue-item queue-${appointment.status || 'scheduled'}`}
                >
                  <div className="queue-number">
                    {index + 1}
                  </div>
                  <div className="queue-patient-info">
                    <div className="queue-patient-name">
                      {getPatientName(appointment.patientId)}
                      {patient && (
                        <span className="queue-patient-age"> ({age} {age === 1 ? 'year' : 'years'} old)</span>
                      )}
                    </div>
                    <div className="queue-appointment-time">
                      Scheduled: {appointment.time}
                    </div>
                    {patient && (
                      <div className="queue-parent-info">
                        Parent: {patient.parentName} | {patient.contactNumber}
                      </div>
                    )}
                  </div>
                  <div className="queue-status">
                    <span className={`status-badge status-${appointment.status}`}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1).replace('-', ' ')}
                    </span>
                  </div>
                  <div className="queue-actions">
                    {!isCompleted && (
                      <button
                        className={`btn-queue btn-${appointment.status || 'scheduled'}`}
                        onClick={() => onUpdateStatus(appointmentId, nextStatus)}
                      >
                        {getStatusButtonText(appointment.status || 'scheduled')}
                      </button>
                    )}
                    {appointment.status === 'in-progress' && (
                      <div className="current-patient-indicator">
                        👨‍⚕️ Currently with Doctor
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {currentInProgressPatient && (
            <div className="current-patient-display">
              <h3>👨‍⚕️ Currently with Doctor:</h3>
              <div className="current-patient-card">
                <div className="current-patient-name">
                  {getPatientName(currentInProgressPatient.patientId)}
                </div>
                <div className="current-patient-time">
                  Appointment Time: {currentInProgressPatient.time}
                </div>
                <div className="current-patient-actions" style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <button
                    className="btn-primary"
                    onClick={handleNextPatient}
                    style={{ padding: '0.75rem 1.5rem' }}
                  >
                    ✅ Done - Next Patient
                  </button>
                  {nextWaitingPatient && (
                    <div style={{ fontSize: '0.9rem', color: '#666' }}>
                      Next: <strong>{getPatientName(nextWaitingPatient.patientId)}</strong> ({nextWaitingPatient.time})
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {!currentInProgressPatient && nextWaitingPatient && (
            <div className="next-patient-prompt" style={{ 
              background: '#f0f9ff', 
              border: '2px solid #3b82f6', 
              borderRadius: '8px', 
              padding: '1.5rem', 
              marginTop: '2rem',
              textAlign: 'center'
            }}>
              <h3 style={{ marginBottom: '1rem', color: '#1e40af' }}>📋 Ready for Next Patient</h3>
              <p style={{ marginBottom: '1rem', color: '#666' }}>
                <strong>{getPatientName(nextWaitingPatient.patientId)}</strong> is waiting
              </p>
              <button
                className="btn-primary"
                onClick={() => onUpdateStatus(nextWaitingPatient._id || nextWaitingPatient.id, 'in-progress')}
                style={{ padding: '0.75rem 2rem', fontSize: '1.1rem' }}
              >
                Call Next Patient
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Health Submissions Tab (Admin)
function HealthSubmissionsTab({ healthSubmissions, setHealthSubmissions, patients, appointments, setAppointments, onMarkAsReviewed, onScheduleAppointment, calculateAge }) {
  const [selectedSubmission, setSelectedSubmission] = useState(null)
  const [filterStatus, setFilterStatus] = useState('all') // 'all', 'submitted', 'reviewed'

  const markAsReviewed = async (submissionId) => {
    try {
      await onMarkAsReviewed(submissionId, 'Admin')
      setSelectedSubmission(null)
    } catch (error) {
      alert('Failed to mark as reviewed: ' + error.message)
    }
  }

  const scheduleAppointment = (submission) => {
    const submissionPatientId = submission.patientId?._id || submission.patientId?.id || submission.patientId
    const patient = patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      const subId = submissionPatientId?.toString?.() || submissionPatientId
      return pId === subId || pId?.toString() === subId?.toString()
    })
    if (patient) {
      const patientId = patient._id || patient.id
      onScheduleAppointment({
        patientId: patientId,
        date: new Date().toISOString().split('T')[0],
        time: '10:00',
        status: 'scheduled',
        reason: `Follow-up for health submission #${submission._id || submission.id}`
      })
      markAsReviewed(submission._id || submission.id)
      alert('Appointment scheduled successfully!')
    }
  }

  const filteredSubmissions = filterStatus === 'all' 
    ? healthSubmissions 
    : healthSubmissions.filter(s => {
        // Handle both 'submitted' status and default status
        if (filterStatus === 'submitted') {
          return s.status === 'submitted' || !s.status || s.status === 'pending'
        }
        return s.status === filterStatus
      })

  const sortedSubmissions = [...filteredSubmissions].sort((a, b) => {
    const dateA = new Date(a.submittedAt || a.createdAt || 0)
    const dateB = new Date(b.submittedAt || b.createdAt || 0)
    return dateB - dateA
  })

  const getPatientInfo = (patientId) => {
    const searchId = patientId?._id || patientId?.id || patientId
    return patients.find(p => {
      const pId = p._id?.toString?.() || p._id || p.id?.toString?.() || p.id
      const sId = searchId?.toString?.() || searchId
      return pId === sId || pId?.toString() === sId?.toString()
    })
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Patient Health Submissions</h2>
        <div className="filter-controls">
          <label>Filter by Status: </label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="submitted">Pending Review</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>
      </div>

      {sortedSubmissions.length === 0 ? (
        <p className="empty-state">No health submissions found.</p>
      ) : (
        <div className="submissions-list">
          {sortedSubmissions.map(submission => {
            const submissionId = submission._id || submission.id
            const patient = getPatientInfo(submission.patientId)
            const age = patient ? calculateAge(patient.dateOfBirth) : null
            
            return (
              <div 
                key={submissionId} 
                className={`submission-card-admin ${(submission.status === 'submitted' || !submission.status || submission.status === 'pending') ? 'pending' : ''}`}
              >
                <div className="submission-card-header">
                  <div>
                    <h3>Submission #{submissionId}</h3>
                    <p className="submission-meta">
                      <strong>Patient:</strong> {submission.patientName}
                      {age && ` (${age} ${age === 1 ? 'year' : 'years'} old)`}
                    </p>
                    <p className="submission-meta">
                      <strong>Guardian:</strong> {submission.guardianName} | {submission.contactNumber}
                    </p>
                    <p className="submission-meta">
                      <strong>Submitted:</strong> {new Date(submission.submittedAt || submission.createdAt || Date.now()).toLocaleString()}
                    </p>
                  </div>
                  <span className={`status-badge status-${submission.status}`}>
                    {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                  </span>
                </div>

                <div className="submission-details-admin">
                  <div className="detail-section">
                    <h4>Symptoms / Sickness Description</h4>
                    <p>{submission.symptoms}</p>
                  </div>
                  
                  <div className="detail-section">
                    <h4>Duration of Symptoms</h4>
                    <p>{submission.duration}</p>
                  </div>

                  {submission.medicalHistory && (
                    <div className="detail-section">
                      <h4>Medical History</h4>
                      <p>{submission.medicalHistory}</p>
                    </div>
                  )}

                  {submission.files && submission.files.length > 0 && (
                    <div className="detail-section">
                      <h4>Uploaded Files ({submission.files.length})</h4>
                      <div className="files-grid">
                        {submission.files.map((file, idx) => (
                          <div key={idx} className="file-preview">
                            {file.type.startsWith('image/') ? (
                              <img src={file.url} alt={file.name} className="file-image" />
                            ) : (
                              <div className="file-icon">📄</div>
                            )}
                            <a href={file.url} target="_blank" rel="noopener noreferrer" className="file-link">
                              {file.name}
                            </a>
                            <span className="file-size-small">({(file.size / 1024).toFixed(2)} KB)</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {submission.reviewedAt && (
                    <div className="review-info-admin">
                      <p><strong>Reviewed:</strong> {new Date(submission.reviewedAt).toLocaleString()}</p>
                      {submission.reviewedBy && <p><strong>Reviewed by:</strong> {submission.reviewedBy}</p>}
                    </div>
                  )}
                </div>

                {(submission.status === 'submitted' || !submission.status || submission.status === 'pending') && (
                  <div className="submission-actions">
                    <button 
                      className="btn-primary"
                      onClick={() => markAsReviewed(submission._id || submission.id)}
                    >
                      Mark as Reviewed
                    </button>
                    <button 
                      className="btn-secondary"
                      onClick={() => scheduleAppointment(submission)}
                    >
                      Schedule Appointment
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default App
