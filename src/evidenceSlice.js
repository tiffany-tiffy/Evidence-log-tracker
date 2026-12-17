import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from './api';
import { logout } from './authSlice';

export const STATUSES = ['Collected', 'In Lab', 'Analysed', 'Returned'];

const thunk = (name, fn) =>
  createAsyncThunk('evidence/' + name, async (arg, { rejectWithValue }) => {
    try {
      return await fn(arg);
    } catch (err) {
      console.error(name + ' failed:', err);
      return rejectWithValue(err.message);
    }
  });

export const fetchItems = thunk('fetch', () => api.getItems());
export const addItem = thunk('add', (data) => api.createItem(data));
export const setStatus = thunk('status', ({ id, status }) => api.changeStatus(id, status));
export const removeItem = thunk('remove', async (id) => {
  await api.deleteItem(id);
  return id;
});

const evidenceSlice = createSlice({
  name: 'evidence',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchItems.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchItems.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.items = payload;
      })
      .addCase(addItem.fulfilled, (state, { payload }) => {
        state.items.push(payload);
      })
      .addCase(setStatus.fulfilled, (state, { payload }) => {
        const i = state.items.findIndex((x) => x.id === payload.id);
        if (i !== -1) state.items[i] = payload;
      })
      .addCase(removeItem.fulfilled, (state, { payload }) => {
        state.items = state.items.filter((x) => x.id !== payload);
      })
      .addCase(logout, (state) => {
        state.items = [];
      })
      .addMatcher(
        (action) => action.type.startsWith('evidence/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.loading = false;
          state.error = action.payload || 'Something went wrong';
        }
      );
  },
});

export const { clearError } = evidenceSlice.actions;
export default evidenceSlice.reducer;
