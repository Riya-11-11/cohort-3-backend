import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice.js'
import conversationsReducer from '../features/conversations/conversationsSlice.js'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    conversations: conversationsReducer,
  },
})
