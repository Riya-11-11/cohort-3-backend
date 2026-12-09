import apiClient from '../../shared/api/axios.js'

export async function register(credentials) {
  const response = await apiClient.post('/auth/register', credentials)
  return response.data.user
}

export async function login(credentials) {
  const response = await apiClient.post('/auth/login', credentials)
  return response.data.user
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me')
  return response.data.user
}

export async function logout() {
  await apiClient.post('/auth/logout')
}

export function getAuthErrorMessage(error) {
  const message = error.response?.data?.message
  return typeof message === 'string' ? message : 'Unable to connect. Please try again.'
}
