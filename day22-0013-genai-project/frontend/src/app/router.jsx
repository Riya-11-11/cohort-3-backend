import App from '../App.jsx'
import { createBrowserRouter } from 'react-router-dom'
import LoginPage from '../features/auth/ui/LoginPage.jsx'
import RegisterPage from '../features/auth/ui/RegisterPage.jsx'
import NotFoundPage from './NotFoundPage.jsx'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
