/**
 * BouziCars — Auth Context
 * Handles JWT auth state, login, logout, and role-based access.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, profileService } from '../services/api';
import { decodeToken, isTokenExpired } from '../utils/helpers';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('bouzicars_token'));
  const [loading, setLoading] = useState(true);

  /* Load user from stored token on mount */
  useEffect(() => {
    const init = async () => {
      if (token && !isTokenExpired(token)) {
        try {
          const res = await profileService.get();
          setUser(res.data.data);
        } catch {
          logout();
        }
      } else if (token) {
        logout();
      }
      setLoading(false);
    };
    init();
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await authService.login(credentials);
    const newToken = res.data.data.token;
    localStorage.setItem('bouzicars_token', newToken);
    setToken(newToken);

    /* Fetch full profile after login */
    const profileRes = await profileService.get();
    setUser(profileRes.data.data);
    toast.success('Welcome back!');
    return profileRes.data.data;
  }, []);

  const register = useCallback(async (data) => {
    const res = await authService.register(data);
    toast.success('Registration successful! Please log in.');
    return res.data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('bouzicars_token');
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }));
  }, []);

  const isAdmin = user?.role === 'ADMIN';
  const isAuthenticated = !!user && !!token && !isTokenExpired(token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
