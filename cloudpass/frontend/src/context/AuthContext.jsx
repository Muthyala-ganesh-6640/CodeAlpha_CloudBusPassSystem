import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { isTokenExpired } from '../utils/helpers';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('cloudpass_token');
    const savedUser = localStorage.getItem('cloudpass_user');

    if (!token || isTokenExpired(token)) {
      localStorage.removeItem('cloudpass_token');
      localStorage.removeItem('cloudpass_user');
      setLoading(false);
      return;
    }

    try {
      if (savedUser) {
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      }
      const { data } = await api.get('/auth/me');
      if (data.success) {
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('cloudpass_user', JSON.stringify(data.user));
      }
    } catch (error) {
      localStorage.removeItem('cloudpass_token');
      localStorage.removeItem('cloudpass_user');
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.success) {
        localStorage.setItem('cloudpass_token', data.token);
        localStorage.setItem('cloudpass_user', JSON.stringify(data.user));
        setUser(data.user);
        setIsAuthenticated(true);
        toast.success(`Welcome back, ${data.user.name}!`);
        return data;
      }
      throw new Error(data.message);
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const { data } = await api.post('/auth/register', userData);
      if (data.success) {
        localStorage.setItem('cloudpass_token', data.token);
        localStorage.setItem('cloudpass_user', JSON.stringify(data.user));
        setUser(data.user);
        setIsAuthenticated(true);
        toast.success('Account created successfully!');
        return data;
      }
      throw new Error(data.message);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('cloudpass_token');
    localStorage.removeItem('cloudpass_user');
    setUser(null);
    setIsAuthenticated(false);
    toast.success('Logged out successfully.');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('cloudpass_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated,
      login,
      register,
      logout,
      updateUser,
      loadUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
