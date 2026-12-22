import { configureStore } from '@reduxjs/toolkit'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App.jsx'
import LandingPage from '../landing/ui/LandingPage.jsx'
import conversationsReducer from '../conversations/conversationsSlice.js'
import {
  getStoredConversationId,
  setStoredConversationId,
} from '../conversations/conversationSelectionStorage.js'
import authReducer, { logout } from './authSlice.js'
import AuthInitializer from './ui/AuthInitializer.jsx'
import { GuestRoute, ProtectedRoute } from './ui/AuthRoute.jsx'
import LoginPage from './ui/LoginPage.jsx'
import RegisterPage from './ui/RegisterPage.jsx'

const { mockApiClient } = vi.hoisted(() => ({
  mockApiClient: { get: vi.fn(), post: vi.fn() },
}))

vi.mock('../../shared/api/axios.js', () => ({ default: mockApiClient }))

function createTestStore() {
  return configureStore({
    reducer: { auth: authReducer, conversations: conversationsReducer },
  })
}

function renderApplication(initialEntry = '/') {
  const store = createTestStore()
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/app',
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
    mockApiClient.get.mockResolvedValue({
      data: {
        success: true,
        conversations: [{ _id: 'conversation-1', title: 'Planning a weekend getaway' }],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      },
    })
    mockApiClient.post.mockReset()
    window.localStorage.clear()
  })

  it('renders the public landing page at the root route', async () => {
    renderApplication('/')

    expect(
      screen.getByRole('heading', { name: 'Big questions. Better conversations.' }),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Start chatting' })).toHaveAttribute(
      'href',
      '/register',
    )
  })

  it('registers with backend fields and enters the authenticated application', async () => {
    const user = userEvent.setup()
    const publicUser = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' }
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    mockApiClient.post.mockResolvedValueOnce({ data: { success: true, user: publicUser } })
    const { router } = renderApplication('/register')

    await enterRegistrationDetails(user)
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('heading', { name: 'Select a conversation' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/app')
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
    const { router } = renderApplication('/login')

    await enterLoginDetails(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Select a conversation' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/app')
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
    expect(await screen.findByRole('heading', { name: 'Select a conversation' })).toBeVisible()
  })

  it('restores a valid session and redirects authenticated users away from login', async () => {
    const publicUser = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' }
    mockApiClient.get.mockResolvedValueOnce({ data: { success: true, user: publicUser } })
    const { router } = renderApplication('/login')

    expect(await screen.findByRole('heading', { name: 'Select a conversation' })).toBeVisible()
    expect(router.state.location.pathname).toBe('/app')
    expect(mockApiClient.get).toHaveBeenCalledWith('/auth/me')
  })

  it('shows a loading state until session restoration completes', async () => {
    let resolveSession
    mockApiClient.get.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveSession = resolve
      }),
    )
    renderApplication('/app')

    expect(screen.getByRole('status')).toHaveTextContent('Checking your session')
    await act(async () => {
      resolveSession({
        data: {
          success: true,
          user: { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' },
        },
      })
    })
    expect(await screen.findByRole('heading', { name: 'Select a conversation' })).toBeVisible()
  })

  it('redirects missing or expired sessions from the protected application to login', async () => {
    mockApiClient.get.mockRejectedValueOnce(apiError(401, 'Authentication required.'))
    renderApplication('/app')

    expect(await screen.findByRole('heading', { name: 'Sign in to Downboot' })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Select a conversation' })).not.toBeInTheDocument()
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
    const { store } = renderApplication('/app')

    await screen.findByRole('heading', { name: 'Select a conversation' })
    setStoredConversationId('user-1', 'conversation-1')
    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    const dialog = await screen.findByRole('dialog', { name: 'Sign out?' })
    await user.click(within(dialog).getByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in to Downboot' })).toBeVisible()
    expect(mockApiClient.post).toHaveBeenCalledWith('/auth/logout')
    await waitFor(() => {
      expect(mockApiClient.get).toHaveBeenCalledTimes(2)
    })
    expect(mockApiClient.get).toHaveBeenNthCalledWith(2, '/conversations', { params: undefined })
    expect(getStoredConversationId('user-1')).toBeNull()
    expect(store.getState().conversations.conversations).toEqual([])
    expect(store.getState().conversations.selectedConversationId).toBeNull()
  })

  it('cancels logout with the dialog and supports keyboard dismissal', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: {
        success: true,
        user: { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' },
      },
    })
    renderApplication('/app')

    await screen.findByRole('heading', { name: 'Select a conversation' })
    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    const dialog = await screen.findByRole('dialog', { name: 'Sign out?' })
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(mockApiClient.post).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    await screen.findByRole('dialog', { name: 'Sign out?' })
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign out' })).toHaveFocus()
    expect(mockApiClient.post).not.toHaveBeenCalled()
  })

  it('ignores a session restore that completes after logout', async () => {
    let resolveSession
    mockApiClient.get.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveSession = resolve
      }),
    )
    mockApiClient.post.mockResolvedValueOnce({ data: { success: true } })
    const { router, store } = renderApplication('/login')

    expect(screen.getByRole('status')).toHaveTextContent('Checking your session')

    await act(async () => {
      await store.dispatch(logout())
    })
    expect(store.getState().auth.sessionStatus).toBe('unauthenticated')

    await act(async () => {
      resolveSession({
        data: {
          success: true,
          user: { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' },
        },
      })
    })

    expect(store.getState().auth.user).toBeNull()
    expect(store.getState().auth.sessionStatus).toBe('unauthenticated')
    expect(router.state.location.pathname).toBe('/login')
    expect(screen.getByRole('heading', { name: 'Sign in to Downboot' })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Select a conversation' })).not.toBeInTheDocument()
  })
})
