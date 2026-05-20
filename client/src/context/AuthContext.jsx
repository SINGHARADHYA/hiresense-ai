// ─── Auth Context ────────────────────────────────────────────
// Global authentication state management with JWT persistence.

import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/apiServices';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('hiresense_token'));
  const [loading, setLoading] = useState(true);

  // Load user on mount if token exists
  useEffect(() => {
    if (token) {
      authService.getProfile()
        .then((res) => setUser(res.data.data.user))
        .catch(() => { logout(); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    const { user: userData, token: newToken } = res.data.data;
    localStorage.setItem('hiresense_token', newToken);
    localStorage.setItem('hiresense_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (name, email, password, role) => {
    const res = await authService.register({ name, email, password, role });
    const { user: userData, token: newToken } = res.data.data;
    localStorage.setItem('hiresense_token', newToken);
    localStorage.setItem('hiresense_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('hiresense_token');
    localStorage.removeItem('hiresense_user');
    setToken(null);
    setUser(null);
  };

  const isRecruiter = user?.role === 'RECRUITER';
  const isCandidate = user?.role === 'CANDIDATE';

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isRecruiter, isCandidate }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
