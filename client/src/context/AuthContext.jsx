import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const ROLE_LABELS = {
  admin: 'Admin',
  manager: 'Manager',
  team_leader: 'Team Leader',
  agent: 'Agent',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dialmitra_user') || localStorage.getItem('user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  function saveSession(data) {
    localStorage.setItem('dialmitra_token', data.token);
    localStorage.setItem('dialmitra_user', JSON.stringify(data.user));
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  async function login(credentials) {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', credentials);

      if (credentials.role && data.user?.role !== credentials.role) {
        throw new Error(`This account is not registered as ${ROLE_LABELS[credentials.role] || credentials.role}. Please select your correct role.`);
      }

      return saveSession(data);
    } finally { setLoading(false); }
  }

  async function register(details) {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { ...details, role: 'admin' });
      return saveSession(data);
    } finally { setLoading(false); }
  }

  function logout() {
    localStorage.removeItem('dialmitra_token');
    localStorage.removeItem('dialmitra_user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, register, logout, loading }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);