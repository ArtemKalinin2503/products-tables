import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { http } from '../../shared/api/http'
import { authStorage } from '../../shared/lib/authStorage'

interface LoginPayload {
  username: string
  password: string
  remember: boolean
}

export interface AuthUser {
  id: number
  firstName: string
  lastName: string
  email: string
  username: string
  image: string
}

interface LoginResponse extends AuthUser {
  accessToken: string
  refreshToken: string
}

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  status: 'idle' | 'loading' | 'authenticated' | 'failed'
  error: string | null
}

const initialState: AuthState = {
  user: null,
  accessToken: authStorage.getAccessToken(),
  refreshToken: authStorage.getRefreshToken(),
  status: authStorage.getAccessToken() ? 'loading' : 'idle',
  error: null,
}

export const login = createAsyncThunk<
  LoginResponse,
  LoginPayload,
  { rejectValue: string }
>('auth/login', async ({ username, password, remember }, { rejectWithValue }) => {
  try {
    const { data } = await http.post<LoginResponse>('/auth/login', {
      username,
      password,
      expiresInMins: 30,
    })

    authStorage.saveTokens(data.accessToken, data.refreshToken, remember)
    return data
  } catch {
    return rejectWithValue('Неверный логин или пароль')
  }
})

export const fetchMe = createAsyncThunk<
  AuthUser,
  void,
  { rejectValue: string }
>('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await http.get<AuthUser>('/auth/me')
    return data
  } catch {
    return rejectWithValue('Сессия истекла. Войдите снова.')
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null
      if (state.status === 'failed') {
        state.status = 'idle'
      }
    },
    logout(state) {
      state.user = null
      state.accessToken = null
      state.refreshToken = null
      state.status = 'idle'
      state.error = null
      authStorage.clearTokens()
    },
  },
  extraReducers(builder) {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'authenticated'
        state.error = null
        state.user = {
          id: action.payload.id,
          firstName: action.payload.firstName,
          lastName: action.payload.lastName,
          email: action.payload.email,
          username: action.payload.username,
          image: action.payload.image,
        }
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Ошибка авторизации'
      })
      .addCase(fetchMe.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.status = 'authenticated'
        state.error = null
        state.user = action.payload
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.payload ?? null
        state.user = null
        state.accessToken = null
        state.refreshToken = null
        authStorage.clearTokens()
      })
  },
})

export const { clearAuthError, logout } = authSlice.actions
export default authSlice.reducer
