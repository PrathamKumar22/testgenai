import axios from 'axios'

const BASE = 'http://127.0.0.1:8000'

const api = axios.create({ baseURL: BASE })

// Attach token to every request automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auth
export const loginUser     = (data) => api.post('/auth/login', data)
export const registerUser  = (data) => api.post('/auth/register', data)

// Tests
export const submitTest    = (data) => api.post('/tests/submit', data)
export const getAllTests    = ()     => api.get('/tests/')
export const getTestCases  = (id)   => api.get(`/tests/${id}/cases`)
export const getTestReport = (id)   => api.get(`/tests/${id}/report`)
export const getStats = () => api.get('/tests/stats/summary')
export const exportPDF = (id) =>
  api.get(`/tests/${id}/export-pdf`, { responseType: 'blob' })

export default api