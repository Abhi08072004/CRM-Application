import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('crm_token');
    const storedUser = localStorage.getItem('crm_user');
    if (token && storedUser) {
      try {
        const rawUserData = JSON.parse(storedUser);
        const userData = {
          id: rawUserData.id || rawUserData.Id,
          name: rawUserData.name || rawUserData.Name,
          email: rawUserData.email || rawUserData.Email,
          role: rawUserData.role || rawUserData.Role
        };
        setUser(userData);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } catch (e) {
        console.error("Failed to parse stored user", e);
        logout();
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:5117/api/auth/login', { email, password });
      const { token, user: rawUserData } = response.data;
      
      // Normalize user data to ensure lowercase property names (id, name, email, role)
      const userData = {
        id: rawUserData.id || rawUserData.Id,
        name: rawUserData.name || rawUserData.Name,
        email: rawUserData.email || rawUserData.Email,
        role: rawUserData.role || rawUserData.Role
      };
      
      localStorage.setItem('crm_token', token);
      localStorage.setItem('crm_user', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userData);
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data || 'Login failed. Please check your credentials.';
      return { 
        success: false, 
        message: errorMessage
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const register = async (name, email, password, role) => {
    try {
      const response = await axios.post('http://localhost:5117/api/auth/register', { name, email, password, role });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data || 'Registration failed.';
      return { 
        success: false, 
        message: errorMessage
      };
    }
  };

  const forgotPassword = async (email) => {
    try {
      const response = await axios.post('http://localhost:5117/api/auth/forgot-password', email, {
        headers: { 'Content-Type': 'application/json' }
      });
      return { success: true, message: response.data.message };
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.response?.data || 'Failed to process request.';
      return { success: false, message: errorMessage };
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    forgotPassword,
    isAdmin: user?.role === 'Admin',
    isSales: user?.role === 'Sales',
    isHR: user?.role === 'HR',
    isCustomer: user?.role === 'Customer',
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
