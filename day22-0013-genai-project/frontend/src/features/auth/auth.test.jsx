import { configureStore } from '@reduxjs/toolkit'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App.jsx'
import authReducer from './authSlice.js'
import AuthInitializer from './ui/AuthInitializer.jsx'
import { GuestRoute, ProtectedRoute } from './ui/AuthRoute.jsx'
import LoginPage from './ui/LoginPage.jsx'
import RegisterPage from './ui/RegisterPage.jsx'

const { mockApiClient } = vi.hoisted(() => ({
  mockApiClient: { get: vi.fn(), post: vi.fn() },
}))

vi.mock('../../shared/api/axios.js', () => ({ default: mockApiClient }))

function createTestStore() {
  return configureStore({ reducer: { auth: authReducer } })
}

function renderApplication(initialEntry = '/') {
  const store = createTestStore()
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <ProtectedRoute>
            <App />
          </ProtectedRoute>
        ),
      },
      {
        path: '/login',
        element: (
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        ),
      },
      {
        path: '/register',
        element: (
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        ),
      },
    ],
    { initialEntries: [initialEntry] },
  )

  return {
    ...render(
      <Provider store={store}>
        <AuthInitializer>
          <RouterProvider router={router} />
        </AuthInitializer>
      </Provider>,
    ),
    router,
    store,
  }
}

function apiError(status, message) {
  return { response: { status, data: { success: false, message } } }
}

async function enterRegistrationDetails(user) {
  await user.type(await screen.findByLabelText('Full name'), 'Ada Lovelace')
  await user.type(await screen.findByLabelText('Email address'), 'ada@example.com')
  await user.type(await screen.findByLabelText('Password'), 'a-strong-password')
  await user.type(await screen.findByLabelText('Confirm password'), 'a-strong-password')
}

async function enterLoginDetails(user) {
  await user.type(await screen.findByLabelText('Email address'), 'ada@example.com')
  await user.type(await screen.findByLabelText('Password'), 'a-strong-password')
}

describe('authentication integration', () => {
  beforeEach(() => {
    mockApiClient.get.mockReset()
    mockApiClient.post.mockReset()
    window.localStorage.clear()
  })

  it('registers with backend fields and enters the authenticated application', async () => {
    const user = userEvent.setup()
    const publicUser = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' }
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    mockApiClient.post.mockResolvedValueOnce({ data: { success: true, user: publicUser } })
    renderApplication('/register')

    await enterRegistrationDetails(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('heading', { name: 'Planning a weekend getaway' })).toBeVisible()
    expect(mockApiClient.post).toHaveBeenCalledWith('/auth/register', {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'a-strong-password',
    })
    expect(window.localStorage.length).toBe(0)
  })

  it('displays backend registration validation errors', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    mockApiClient.post.mockRejectedValueOnce(apiError(400, 'Name must be between 1 and 80 characters.'))
    renderApplication('/register')

    await enterRegistrationDetails(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Name must be between 1 and 80 characters.',
    )
    expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled()
  })

  it('prevents a registration request when password confirmation does not match', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    renderApplication('/register')

    await user.type(await screen.findByLabelText('Full name'), 'Ada Lovelace')
    await user.type(await screen.findByLabelText('Email address'), 'ada@example.com')
    await user.type(await screen.findByLabelText('Password'), 'a-strong-password')
    await user.type(await screen.findByLabelText('Confirm password'), 'different-password')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.')
    expect(mockApiClient.post).not.toHaveBeenCalled()
  })

  it('logs in with backend credentials and enters the authenticated application', async () => {
    const user = userEvent.setup()
    const publicUser = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' }
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    mockApiClient.post.mockResolvedValueOnce({ data: { success: true, user: publicUser } })
    renderApplication('/login')

    await enterLoginDetails(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Planning a weekend getaway' })).toBeVisible()
    expect(mockApiClient.post).toHaveBeenCalledWith('/auth/login', {
      email: 'ada@example.com',
      password: 'a-strong-password',
    })
    expect(window.localStorage.length).toBe(0)
  })

  it('shows invalid login credentials returned by the backend', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    mockApiClient.post.mockRejectedValueOnce(apiError(401, 'Invalid email or password.'))
    renderApplication('/login')

    await enterLoginDetails(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.')
  })

  it('disables login while pending and ignores duplicate form submissions', async () => {
    const user = userEvent.setup()
    let resolveLogin
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    mockApiClient.post.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveLogin = resolve
      }),
    )
    renderApplication('/login')

    await enterLoginDetails(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    const submitButton = screen.getByRole('button', { name: 'Signing in…' })
    expect(submitButton).toBeDisabled()
    fireEvent.submit(submitButton.closest('form'))
    expect(mockApiClient.post).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveLogin({
        data: {
          success: true,
          user: { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' },
        },
      })
    })
    expect(await screen.findByRole('heading', { name: 'Planning a weekend getaway' })).toBeVisible()
  })

  it('restores a valid session and redirects authenticated users away from login', async () => {
    const publicUser = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' }
    mockApiClient.get.mockResolvedValueOnce({ data: { success: true, user: publicUser } })
    renderApplication('/login')

    expect(await screen.findByRole('heading', { name: 'Planning a weekend getaway' })).toBeVisible()
    expect(mockApiClient.get).toHaveBeenCalledWith('/auth/me')
  })

  it('shows a loading state until session restoration completes', async () => {
    let resolveSession
    mockApiClient.get.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveSession = resolve
      }),
    )
    renderApplication('/')

    expect(screen.getByRole('status')).toHaveTextContent('Checking your session')
    await act(async () => {
      resolveSession({
        data: {
          success: true,
          user: { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' },
        },
      })
    })
    expect(await screen.findByRole('heading', { name: 'Planning a weekend getaway' })).toBeVisible()
  })

  it('redirects missing or expired sessions from the protected application to login', async () => {
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    renderApplication('/')

    expect(await screen.findByRole('heading', { name: 'Sign in to Downboot' })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Planning a weekend getaway' })).not.toBeInTheDocument()
  })

  it('ends the session through the backend and redirects to login', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: {
        success: true,
        user: { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' },
      },
    })
    mockApiClient.post.mockResolvedValueOnce({ data: { success: true } })
    renderApplication('/')

    await screen.findByRole('heading', { name: 'Planning a weekend getaway' })
    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in to Downboot' })).toBeVisible()
    expect(mockApiClient.post).toHaveBeenCalledWith('/auth/logout')
    await waitFor(() => {
      expect(mockApiClient.get).toHaveBeenCalledTimes(1)
    })
  })
})
