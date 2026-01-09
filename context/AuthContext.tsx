
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { login as authLogin } from '../services/authService';

interface AuthContextType {
  user: User | null;
  login: (phone: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Check local storage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('sc_user');
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (phone: string, password: string): Promise<boolean> => {
    try {
      const response = await authLogin({ phone, password });
      
      if (response && response.user) {
        // Store the token
        localStorage.setItem('token', response.token);
        
        // Map backend user data to our User type with proper type checking
        const userData: User = {
          id: response.user.id,
          phone: response.user.phone,
          firstName: response.user.first_name,
          lastName: response.user.last_name,
          role: (response.user.role === 'admin' ? 'admin' : 'user'),
          plan: (['free', 'pro_6', 'pro_9', 'pro_12'].includes(response.user.plan) ? 
               response.user.plan as 'free' | 'pro_6' | 'pro_9' | 'pro_12' : 'free'),
          planExpiry: response.user.plan_expiry,
          avatar: response.user.avatar || `${response.user.first_name.charAt(0)}${response.user.last_name ? response.user.last_name.charAt(0) : ''}`
        };
        
        setUser(userData);
        localStorage.setItem('sc_user', JSON.stringify(userData));
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sc_user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('sc_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, updateUser }}>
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
