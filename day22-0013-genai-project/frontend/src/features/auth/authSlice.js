import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import * as authApi from './authApi.js'
import { clearStoredConversationId } from '../conversations/conversationSelectionStorage.js'

//createAsyncThunk generates pending, fulfilled, and rejected action types for the async function provided. It handles asynchronous operations and dispatches the appropriate actions based on the promise's lifecycle. It also allows for error handling and returning values from the async function.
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
    const userId = getState().auth.user?.id //retrieve the user ID 
    try {
      await authApi.logout()
    } catch (error) {
      clearStoredConversationId(userId)// Clear the stored conversation ID even if logout fails from the local storage to ensure that the user is logged out and the conversation ID is cleared.
      return rejectWithValue(authApi.getAuthErrorMessage(error))
    }
    clearStoredConversationId(userId)
  },
)

const initialState = {
  user: null,
  sessionStatus: 'checking',
  sessionGeneration: 0, //session generation counter
  requestStatus: 'idle', //it means that there is no ongoing request for authentication-related actions (register, login, logout). It indicates that the application is not currently processing any authentication requests.
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {}, //A reducer is a function that receives the current state and an action, then determines how the state should change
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

        state.user = action.payload //User info saved in redux state
        state.sessionStatus = 'authenticated' //mark as authenticated
        state.error = null
      })
      .addCase(restoreSession.rejected, (state, action) => {
        if (action.meta.sessionGeneration !== state.sessionGeneration) {
          // If the session generation in the action meta does not match the current session generation in the state, it means that the session restoration request is outdated or irrelevant. In this case, we simply return without making any changes to the state.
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
        state.user = action.payload //saves user's data
        state.sessionStatus = 'authenticated'
        state.requestStatus = 'idle'
        state.error = null
      })
      .addCase(register.rejected, (state, action) => {
        state.requestStatus = 'idle'
        state.error = action.payload || 'Unable to create your account.' //action.payload contains the error message 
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
