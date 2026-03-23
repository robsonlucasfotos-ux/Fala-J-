// Redux store — estado global do app
import { configureStore, createSlice } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── AUTH SLICE ───────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: { token: null, family: null },
  reducers: {
    setAuth: (state, action) => {
      state.token = action.payload.token;
      state.family = action.payload.family;
      AsyncStorage.setItem('token', action.payload.token);
    },
    logout: (state) => {
      state.token = null;
      state.family = null;
      AsyncStorage.removeItem('token');
    }
  }
});

// ── CHILD SLICE ──────────────────────────────────────────
const childSlice = createSlice({
  name: 'child',
  initialState: { selected: null, list: [] },
  reducers: {
    setChildren: (state, action) => { state.list = action.payload; },
    selectChild: (state, action) => { state.selected = action.payload; }
  }
});

// ── SESSION SLICE ────────────────────────────────────────
const sessionSlice = createSlice({
  name: 'session',
  initialState: { current: null, xpEarned: 0 },
  reducers: {
    startSession: (state, action) => { state.current = action.payload; state.xpEarned = 0; },
    addXp: (state, action) => { state.xpEarned += action.payload; },
    endSession: (state) => { state.current = null; }
  }
});

export const { setAuth, logout } = authSlice.actions;
export const { setChildren, selectChild } = childSlice.actions;
export const { startSession, addXp, endSession } = sessionSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    child: childSlice.reducer,
    session: sessionSlice.reducer
  }
});
