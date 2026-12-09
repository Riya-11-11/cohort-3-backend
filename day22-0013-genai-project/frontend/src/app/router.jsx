import App from '../App.jsx'
import { createBrowserRouter } from 'react-router-dom'
import LoginPage from '../features/auth/ui/LoginPage.jsx'
import RegisterPage from '../features/auth/ui/RegisterPage.jsx'
import { GuestRoute, ProtectedRoute } from '../features/auth/ui/AuthRoute.jsx'
import NotFoundPage from './NotFoundPage.jsx'

export const router = createBrowserRouter([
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
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
