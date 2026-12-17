import { useSelector } from 'react-redux'
// allows a component to read data from the Redux store
import { Navigate } from 'react-router-dom'
import AuthStatus from './AuthStatus.jsx'

function AuthRoute({ children, requireAuthentication }) {
  const sessionStatus = useSelector((state) => state.auth.sessionStatus)

  if (sessionStatus === 'checking') {
    return <AuthStatus />
  }
  if (sessionStatus === 'error') {
    return <AuthStatus error />
  }
  if (requireAuthentication && sessionStatus === 'unauthenticated') {
    return <Navigate replace to="/login" />
  }
  if (!requireAuthentication && sessionStatus === 'authenticated') {
    return <Navigate replace to="/app" />
  }

  return children
}

export function ProtectedRoute({ children }) {
  return <AuthRoute requireAuthentication>{children}</AuthRoute>
}

export function GuestRoute({ children }) {
  return <AuthRoute>{children}</AuthRoute>
}

export default AuthRoute
