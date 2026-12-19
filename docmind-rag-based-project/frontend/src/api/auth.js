import apiClient from './client'

/**
 * POST /api/v1/auth/login
 * Returns LoginResponse: { accessToken, user: { id, username, email, role } }
 */
export async function loginRequest({ username, password }) {
  const { data } = await apiClient.post('/api/v1/auth/login', {
    username,
    password,
  })
  return data
}

/**
 * POST /api/v1/auth/register
 * Returns UserDto: { id, username, email, role }
 */
export async function registerRequest({ username, email, password }) {
  const { data } = await apiClient.post('/api/v1/auth/register', {
    username,
    email,
    password,
  })
  return data
}

