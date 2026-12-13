import { describe, expect, it } from 'vitest'
import { getAuthErrorMessage } from './authApi.js'

describe('getAuthErrorMessage', () => {
  it('uses a message from a JSON client-error response', () => {
    expect(
      getAuthErrorMessage({
        response: { status: 400, data: { success: false, message: 'Invalid email.' } },
      }),
    ).toBe('Invalid email.')
  })

  it('uses a safe plain-text client-error response', () => {
    expect(
      getAuthErrorMessage({
        response: {
          status: 429,
          data: 'Too many requests. Please try again later.',
        },
      }),
    ).toBe('Too many requests. Please try again later.')
  })

  it('does not expose server-error details', () => {
    expect(
      getAuthErrorMessage({
        response: {
          status: 500,
          data: { success: false, message: 'MongoDB connection string leaked.' },
        },
      }),
    ).toBe('Something went wrong. Please try again later.')
  })

  it('uses the connection fallback for unsafe response bodies and network errors', () => {
    expect(
      getAuthErrorMessage({
        response: { status: 429, data: '<html>internal details</html>' },
      }),
    ).toBe('Unable to connect. Please try again.')
    expect(getAuthErrorMessage({ message: 'Network Error' })).toBe(
      'Unable to connect. Please try again.',
    )
  })
})
