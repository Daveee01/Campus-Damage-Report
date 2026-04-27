import axios from 'axios'

const API_URL = '/api'

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authService = {
  register: async (data) => {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  login: async (data) => {
    const response = await api.post('/auth/login', data)
    return response.data
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },
}

export const imageService = {
  uploadImage: async (file) => {
    const formData = new FormData()
    formData.append('image', file)
    
    const response = await axios.post(`${API_URL}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    })
    return response.data
  },
}

export const reportService = {
  createReport: async (data) => {
    const response = await api.post('/reports', data)
    return response.data
  },

  getReports: async () => {
    const response = await api.get('/reports')
    return response.data
  },

  getReport: async (id) => {
    const response = await api.get(`/reports/admin/${id}`)
    return response.data
  },

  updateReportStatus: async (id, status) => {
    const response = await api.put(`/reports/admin/${id}/status`, { status })
    return response.data
  },

  // FUNGSI BARU UNTUK DELETE
  deleteReport: async (id) => {
    const response = await api.delete(`/reports/admin/${id}`)
    return response.data
  },

  trackMyReports: async () => {
    const response = await api.get('/reports/track/me')
    return response.data
  },

  trackReports: async (nim) => {
    const response = await api.get(`/reports/track/${nim}`)
    return response.data
  },

  trackReportsFromSession: async () => {
    const response = await api.get('/reports/track')
    return response.data
  },

  setTrackSession: async (nim) => {
    const response = await api.post('/reports/track/session', { nim })
    return response.data
  },
}

export default api