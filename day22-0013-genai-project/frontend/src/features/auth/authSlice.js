import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as authApi from './authApi.js'
import { clearStoredConversationId } from '../conversations/conversationSelectionStorage.js'

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { getState, rejectWithValue, fulfillWithValue }) => {
    const sessionGeneration = getState().auth.sessionGeneration

    try {
      return fulfillWithValue(await authApi.getCurrentUser(), { sessionGeneration })
    } catch (error) {
      return rejectWithValue({
        status: error.response?.status,
        message: authApi.getAuthErrorMessage(error),
      }, { sessionGeneration })
    }
  },
)

export const register = createAsyncThunk(
  'auth/register',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authApi.register(credentials)
    } catch (error) {
      return rejectWithValue(authApi.getAuthErrorMessage(error))
    }
  },
)

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    return await authApi.login(credentials)
  } catch (error) {
    return rejectWithValue(authApi.getAuthErrorMessage(error))
  }
})

export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { getState, rejectWithValue }) => {
    const userId = getState().auth.user?.id
    try {
      await authApi.logout()
    } catch (error) {
      clearStoredConversationId(userId)
      return rejectWithValue(authApi.getAuthErrorMessage(error))
    }
    clearStoredConversationId(userId)
  },
)

const initialState = {
  user: null,
  sessionStatus: 'checking',
  sessionGeneration: 0,
  requestStatus: 'idle',
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.sessionStatus = 'checking'
        state.error = null
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        if (action.meta.sessionGeneration !== state.sessionGeneration) {
          return
        }

        state.user = action.payload
        state.sessionStatus = 'authenticated'
        state.error = null
      })
      .addCase(restoreSession.rejected, (state, action) => {
        if (action.meta.sessionGeneration !== state.sessionGeneration) {
          return
        }

        if (action.payload?.status === 401) {
          state.user = null
          state.sessionStatus = 'unauthenticated'
          state.error = null
          return
        }

        state.user = null
        state.sessionStatus = 'error'
        state.error = action.payload?.message || 'Unable to restore your session.'
      })
      .addCase(register.pending, (state) => {
        state.requestStatus = 'pending'
        state.error = null
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload
        state.sessionStatus = 'authenticated'
        state.requestStatus = 'idle'
        state.error = null
      })
      .addCase(register.rejected, (state, action) => {
        state.requestStatus = 'idle'
        state.error = action.payload || 'Unable to create your account.'
      })
      .addCase(login.pending, (state) => {
        state.requestStatus = 'pending'
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload
        state.sessionStatus = 'authenticated'
        state.requestStatus = 'idle'
        state.error = null
      })
      .addCase(login.rejected, (state, action) => {
        state.requestStatus = 'idle'
        state.error = action.payload || 'Unable to sign in.'
      })
      .addCase(logout.pending, (state) => {
        state.sessionGeneration += 1
        state.requestStatus = 'pending'
        state.error = null
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.sessionStatus = 'unauthenticated'
        state.requestStatus = 'idle'
        state.error = null
      })
      .addCase(logout.rejected, (state, action) => {
        state.user = null
        state.sessionStatus = 'unauthenticated'
        state.requestStatus = 'idle'
        state.error = action.payload || 'Unable to confirm that you were signed out.'
      })
  },
})

export default authSlice.reducer
