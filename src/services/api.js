const API_BASE_URL = '/api'

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    // Check if response is ok before parsing JSON
    if (!response.ok) {
      let errorMessage = 'API request failed'
      try {
        const errorData = await response.json()
        errorMessage = errorData.message || errorData.error || errorMessage
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`
      }
      throw new Error(errorMessage)
    }

    // Try to parse JSON, but handle non-JSON responses
    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json()
      return data
    } else {
      const text = await response.text()
      return text ? JSON.parse(text) : {}
    }
  } catch (error) {
    console.error('API Error:', error)
    // Re-throw with more context if it's a network error
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Make sure the server is running on port 5001.')
    }
    throw error
  }
}

// Auth API
export const authAPI = {
  adminLogin: (email, password) => 
    apiCall('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  patientLogin: (email, password) =>
    apiCall('/auth/patient/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
}

// User API
export const userAPI = {
  signup: (userData) =>
    apiCall('/users/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  getAll: () => apiCall('/users'),
}

// Patient API
export const patientAPI = {
  getAll: () => apiCall('/patients'),
  
  getById: (id) => apiCall(`/patients/${id}`),
  
  getByAccountId: (accountId) => apiCall(`/patients/account/${accountId}`),
  
  create: (patientData) =>
    apiCall('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData),
    }),

  update: (id, updates) =>
    apiCall(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  delete: (id) =>
    apiCall(`/patients/${id}`, {
      method: 'DELETE',
    }),

  addConsultation: (patientId, consultationData) =>
    apiCall(`/patients/${patientId}/consultations`, {
      method: 'POST',
      body: JSON.stringify(consultationData),
    }),

  addVaccination: (patientId, vaccinationData) =>
    apiCall(`/patients/${patientId}/vaccinations`, {
      method: 'POST',
      body: JSON.stringify(vaccinationData),
    }),
}

// Appointment API
export const appointmentAPI = {
  getAll: () => apiCall('/appointments'),
  
  getById: (id) => apiCall(`/appointments/${id}`),
  
  create: (appointmentData) =>
    apiCall('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
    }),

  updateStatus: (id, status) =>
    apiCall(`/appointments/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  delete: (id) =>
    apiCall(`/appointments/${id}`, {
      method: 'DELETE',
    }),
}

// Health Submission API
export const healthSubmissionAPI = {
  getAll: () => apiCall('/health-submissions'),
  
  getById: (id) => apiCall(`/health-submissions/${id}`),
  
  create: (submissionData) =>
    apiCall('/health-submissions', {
      method: 'POST',
      body: JSON.stringify(submissionData),
    }),

  markAsReviewed: (id, reviewedBy) =>
    apiCall(`/health-submissions/${id}/review`, {
      method: 'PUT',
      body: JSON.stringify({ reviewedBy }),
    }),
}

// Notification API
export const notificationAPI = {
  getAll: (read = null) => {
    const query = read !== null ? `?read=${read}` : ''
    return apiCall(`/notifications${query}`)
  },
  
  getUnreadCount: () => apiCall('/notifications/unread/count'),
  
  markAsRead: (id) =>
    apiCall(`/notifications/${id}/read`, {
      method: 'PUT',
    }),

  markAllAsRead: () =>
    apiCall('/notifications/read-all', {
      method: 'PUT',
    }),
}

