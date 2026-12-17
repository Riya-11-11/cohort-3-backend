import { configureStore } from '@reduxjs/toolkit' //creates and configures our Redux store
import authReducer from '../features/auth/authSlice.js' //manages authentication-related state
import conversationsReducer from '../features/conversations/conversationsSlice.js' //manages conversation-related state

export const store = configureStore({
  reducer: {
    auth: authReducer,
    conversations: conversationsReducer,
  },
})
