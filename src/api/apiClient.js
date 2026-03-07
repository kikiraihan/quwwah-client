import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Attach Bearer token if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('quwwah-token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 — force logout
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('quwwah-token')
      localStorage.removeItem('quwwah-user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default apiClient
