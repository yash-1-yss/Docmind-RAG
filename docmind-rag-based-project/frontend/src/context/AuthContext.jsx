import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { loginRequest, registerRequest } from '../api/auth'
import { TOKEN_KEY, USER_KEY } from '../api/client'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => readStoredUser())

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession()
    }
    window.addEventListener('docmind:unauthorized', handleUnauthorized)
    return () => {
      window.removeEventListener('docmind:unauthorized', handleUnauthorized)
    }
  }, [clearSession])

  const login = useCallback(async ({ username, password }) => {
    const response = await loginRequest({ username, password })
    const accessToken = response?.accessToken
    const userData = response?.user ?? null

    if (!accessToken) {
      throw new Error('Authentication succeeded but no access token was returned.')
    }

    localStorage.setItem(TOKEN_KEY, accessToken)
    if (userData) {
      localStorage.setItem(USER_KEY, JSON.stringify(userData))
    }

    setToken(accessToken)
    setUser(userData)
    return response
  }, [])

  const register = useCallback(async ({ username, email, password }) => {
    return registerRequest({ username, email, password })
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

