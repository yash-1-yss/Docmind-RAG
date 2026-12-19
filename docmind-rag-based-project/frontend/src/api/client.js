import axios from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081'

export const TOKEN_KEY = 'docmind_token'
export const USER_KEY = 'docmind_user'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach JWT Bearer token to every outgoing request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Handle 401 Unauthorized responses globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const requestUrl = error.config?.url || ''
    const isAuthRequest =
      requestUrl.includes('/api/v1/auth/login') ||
      requestUrl.includes('/api/v1/auth/register')

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)

      // Notify React AuthContext if mounted
      window.dispatchEvent(new CustomEvent('docmind:unauthorized'))

      if (window.location.pathname !== '/login') {
        window.location.replace('/login')
      }
    }

    return Promise.reject(error)
  },
)

export function extractErrorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data
  if (typeof data === 'string' && data.trim()) {
    return data
  }
  if (data?.message) {
    if (data.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
      const details = Object.values(data.data).filter(Boolean).join(', ')
      if (details) return `${data.message}: ${details}`
    }
    return data.message
  }
  if (data?.error) {
    return data.error
  }
  if (error?.message) {
    if (error.message === 'Network Error') {
      return `Unable to reach the DocMind server at ${API_BASE_URL}. Please make sure the backend is running.`
    }
    return error.message
  }
  return fallback
}

export default apiClient

