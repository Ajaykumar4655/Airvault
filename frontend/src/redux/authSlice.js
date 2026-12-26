import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../services/authService';

const savedUser = (() => {
  try {
    const raw = localStorage.getItem('airvault_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const data = await authService.login(credentials);
      if (data.token) localStorage.setItem('airvault_token', data.token);
      if (data.user) localStorage.setItem('airvault_user', JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || 'Unable to sign in. Check credentials or backend status.'
      );
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await authService.register(payload);
      if (data.token) localStorage.setItem('airvault_token', data.token);
      if (data.user) localStorage.setItem('airvault_user', JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || 'Registration failed. Please try again.'
      );
    }
  }
);

const initialState = {
  user: savedUser,
  token: localStorage.getItem('airvault_token') || null,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setDemoUser(state, action) {
      state.user = action.payload;
      state.token = 'demo-session';
      localStorage.setItem('airvault_user', JSON.stringify(action.payload));
      localStorage.setItem('airvault_token', 'demo-session');
      state.error = null;
    },
    logoutLocal(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem('airvault_user');
      localStorage.removeItem('airvault_token');
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setDemoUser, logoutLocal, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
