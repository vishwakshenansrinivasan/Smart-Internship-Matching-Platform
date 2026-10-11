import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axiosClient.js';
import { useNotification } from './NotificationContext.jsx';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useNotification();

  // Load user details if token is saved in localStorage
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        if (response.success && response.data) {
          setUser(response.data.user);
          setProfile(response.data.profile);
        }
      } catch (err) {
        console.warn('Authentication validation error:', err.message);
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.success) {
        const { user: userData, profile: profileData, token: tokenData } = response.data;
        localStorage.setItem('token', tokenData);
        setToken(tokenData);
        setUser(userData);
        setProfile(profileData);
        showToast(`Welcome back, ${userData.name}!`, 'success');
        return { success: true, user: userData };
      }
    } catch (err) {
      showToast(err.message, 'error');
      return { success: false, message: err.message };
    }
  };

  const register = async (registrationData) => {
    try {
      const response = await api.post('/auth/register', registrationData);
      if (response.success) {
        const { user: userData, profile: profileData, token: tokenData } = response.data;
        localStorage.setItem('token', tokenData);
        setToken(tokenData);
        setUser(userData);
        setProfile(profileData);
        showToast(`Account created successfully! Welcome, ${userData.name}!`, 'success');
        return { success: true, user: userData };
      }
    } catch (err) {
      showToast(err.message, 'error');
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setProfile(null);
    showToast('Logged out successfully', 'info');
  };

  const updateProfile = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  const refreshUser = async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.success && response.data) {
        setUser(response.data.user);
        setProfile(response.data.profile);
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isStudent: user?.role === 'student',
        isCompany: user?.role === 'company',
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
