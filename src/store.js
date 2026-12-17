import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import evidenceReducer from './evidenceSlice';

export const store = configureStore({
  reducer: { auth: authReducer, evidence: evidenceReducer },
});
