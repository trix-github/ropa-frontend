import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const refreshInProgress = useRef(false);

  useEffect(() => {
    loadUserFromStorage();
  }, []);

  const loadUserFromStorage = async () => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      try {
        console.log(JSON.parse(storedUser));
        setUser(JSON.parse(storedUser));
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        // Don't call refreshUser here to avoid double calls
      } catch (error) {
        console.error('Failed to load user from storage:', error);
      }
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/login', { email, password });
      const { token, user: userData } = response.data;

      console.log("Login response:", response.data);
      console.log("User data:", userData);
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      setUser(userData);
      return userData;
    } catch (error) {
      throw error;
    }
  };

  const refreshUser = useCallback(async () => {
    // Prevent multiple simultaneous refresh calls
    if (refreshInProgress.current) {
      return null;
    }
    
    refreshInProgress.current = true;
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return null;
      }
      
      const response = await api.get('/user');
      if (response.data) {
        // Only update if data has changed
        const currentUserStr = JSON.stringify(user);
        const newUserStr = JSON.stringify(response.data);
        
        if (currentUserStr !== newUserStr) {
          setUser(response.data);
          localStorage.setItem('user', JSON.stringify(response.data));
        }
        return response.data;
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
      return null;
    } finally {
      refreshInProgress.current = false;
    }
  }, [user]); // Only recreate if user changes

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};