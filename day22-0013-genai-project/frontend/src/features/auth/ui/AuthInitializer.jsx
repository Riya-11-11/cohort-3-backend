import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { restoreSession } from '../authSlice.js'

function AuthInitializer({ children }) {
  const dispatch = useDispatch() //gives us access to Redux's dispatch function.

  useEffect(() => {
    dispatch(restoreSession()) //restoreSession calls the backend's /auth/me endpoint through authApi.js
  }, [dispatch])

  return children
}

export default AuthInitializer
