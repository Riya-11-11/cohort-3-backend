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

function getSafeErrorMessage(message) {
  if (typeof message !== 'string') {
    return null
  }

  const trimmedMessage = message.trim()
  if (!trimmedMessage || trimmedMessage.length > 240 || /[<>]/.test(trimmedMessage)) {
    return null
  }

  return trimmedMessage
}

export function getAuthErrorMessage(error) {
  const response = error?.response
  if (!response) {
    return 'Unable to connect. Please try again.'
  }
  if (response.status >= 500) {
    return 'Something went wrong. Please try again later.'
  }

  const data = response.data
  const message =
    data && typeof data === 'object'
      ? getSafeErrorMessage(data.message)
      : getSafeErrorMessage(data)

  return message || 'Unable to connect. Please try again.'
}
