import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const STORAGE_KEY = 'autozone_token';

const getInitialToken = () => {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(STORAGE_KEY);
    }
  } catch {
    // Graceful fallback for non-browser or restricted storage environments
  }
  return null;
};

const initialToken = getInitialToken();

const initialState = {
  user: null,
  token: initialToken,
  // Fix 2: Start strictly unauthenticated until /api/auth/me successfully validates the token
  isAuthenticated: false,
  // If a token was retrieved from storage, mark loading as true while session is being verified
  loading: Boolean(initialToken),
  error: null,
};

/**
 * Async Thunk: Login user with email & password
 * POST /api/auth/login
 */
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        // Fix 1: Clear any stale token from localStorage upon login failure
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(STORAGE_KEY);
        }
        if (response.status === 429) {
          return rejectWithValue('Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.');
        }
        return rejectWithValue(data?.message || 'Identifiants invalides');
      }

      const token = data?.data?.token;
      const user = data?.data?.user;

      if (token && typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, token);
      }

      return { user, token };
    } catch {
      // Fix 1: Clear stale token on network error during login
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
      return rejectWithValue('Erreur réseau : impossible de joindre le serveur.');
    }
  }
);

/**
 * Async Thunk: Register user and immediately authenticate
 * POST /api/auth/register -> POST /api/auth/login
 */
export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password }, { dispatch, rejectWithValue }) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 409) {
          return rejectWithValue('Un compte avec cette adresse email existe déjà.');
        }
        return rejectWithValue(data?.message || "Échec de l'inscription");
      }

      // Backend register returns user info without a JWT; log in immediately to obtain session token
      const loginResult = await dispatch(loginUser({ email, password })).unwrap();
      return loginResult;
    } catch (err) {
      if (typeof err === 'string') {
        return rejectWithValue(err);
      }
      return rejectWithValue('Erreur réseau : impossible de joindre le serveur.');
    }
  }
);

/**
 * Async Thunk: Validate existing token & restore session
 * GET /api/auth/me
 */
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { getState, rejectWithValue }) => {
    try {
      const token = getState().auth.token || (typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null);

      if (!token) {
        return null;
      }

      const response = await fetch('/api/auth/me', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Fix 2: If server rejects token (401), remove invalid token from localStorage
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(STORAGE_KEY);
        }
        return rejectWithValue({ isNetworkError: false, message: 'Session expirée ou invalide' });
      }

      const data = await response.json().catch(() => null);

      if (!data?.data?.user) {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(STORAGE_KEY);
        }
        return rejectWithValue({ isNetworkError: false, message: 'Profil utilisateur non valide' });
      }

      return {
        user: data.data.user,
        token,
      };
    } catch {
      // Fix 2: On network error, keep token in storage for retry, but reject checkAuth so user remains unauthenticated
      return rejectWithValue({ isNetworkError: true, message: 'Impossible de vérifier la session (serveur inaccessible)' });
    }
  }
);

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Explicitly set token (e.g., when captured from Google OAuth URL callback)
    setToken: (state, action) => {
      const token = action.payload;
      state.token = token;
      state.error = null;
      if (typeof localStorage !== 'undefined') {
        if (token) {
          localStorage.setItem(STORAGE_KEY, token);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    },
    // Clear user session
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    },
    // Clear error messages
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // loginUser
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        // Fix 1: Reset auth state and clear stale token on login failure
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = action.payload || 'Échec de la connexion';
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(STORAGE_KEY);
        }
      })

      // registerUser
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = action.payload || "Échec de l'inscription";
      })

      // checkAuth
      .addCase(checkAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.user) {
          // Fix 2: Only mark authenticated once /api/auth/me returns a valid user profile
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
          state.error = null;
        } else {
          state.user = null;
          state.token = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(checkAuth.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        const isNetwork = action.payload?.isNetworkError;
        if (isNetwork) {
          // Fix 2: Preserve token in state for possible retry, but keep user unauthenticated
        } else {
          // Fix 2: 401 or invalid profile: completely wipe token
          state.token = null;
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(STORAGE_KEY);
          }
        }
      });
  },
});

export const { setToken, logout, clearAuthError } = authSlice.actions;

// Selectors
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthToken = (state) => state.auth.token;

export default authSlice.reducer;
