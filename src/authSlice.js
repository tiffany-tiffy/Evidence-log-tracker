import { createSlice, createAsyncThunk, isAnyOf } from '@reduxjs/toolkit';
import { api } from './api';

const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

const makeAuthThunk = (name, fn) =>
  createAsyncThunk('auth/' + name, async (credentials, { rejectWithValue }) => {
    try {
      const data = await fn(credentials);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data.user;
    } catch (err) {
      console.error(name + ' failed:', err);
      return rejectWithValue(err.message);
    }
  });

export const login = makeAuthThunk('login', (c) => api.login(c));
export const register = makeAuthThunk('register', (c) => api.register(c));

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: storedUser(), loading: false, error: null },
  reducers: {
    logout(state) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(isAnyOf(login.pending, register.pending), (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher(isAnyOf(login.fulfilled, register.fulfilled), (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addMatcher(isAnyOf(login.rejected, register.rejected), (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
