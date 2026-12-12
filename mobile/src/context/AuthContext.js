import { createContext, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  getStoredToken,
  loginWithEmail,
  logoutUser,
  registerWithEmail,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  // Validate stored JWT on app startup
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const storedToken = await getStoredToken();
        if (!storedToken) {
          return;
        }

        const result = await fetchCurrentUser(storedToken);
        if (isMounted && result.user) {
          setUser(result.user);
        }
      } catch {
        // Network error or validation failure: keep user unauthenticated
      } finally {
        if (isMounted) {
          setInitializing(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email, password) => {
    try {
      const result = await loginWithEmail(email, password);
      setUser(result.user);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error:
          err?.message ||
          'Erreur réseau : impossible de contacter le serveur.',
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const result = await registerWithEmail(name, email, password);
      setUser(result.user);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error:
          err?.message ||
          'Erreur réseau : impossible de contacter le serveur.',
      };
    }
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  const value = {
    user,
    isAuthenticated: Boolean(user),
    initializing,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth doit être utilisé à l’intérieur de AuthProvider');
  }
  return context;
}
