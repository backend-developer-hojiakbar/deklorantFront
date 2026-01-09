import axios from 'axios';
import { User } from '../types';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const authApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
authApi.interceptors.request.use(
  (config) => {
    // Try to get token from multiple possible sources
    let token = localStorage.getItem('token');
    if (!token) {
      token = sessionStorage.getItem('token');
    }
    if (!token) {
      // Check if there's a token in a global variable or context
      token = (window as any).authToken || (window as any).userToken;
    }
    
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

interface LoginCredentials {
  phone: string;
  password: string;
}

interface LoginResponse {
  user: {
    id: string;
    phone: string;
    first_name: string;
    last_name: string;
    role: string;
    plan: string;
    plan_expiry: string;
    avatar?: string;
  };
  token: string;
}

export const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
  try {
    const response = await authApi.post<LoginResponse>('/auth/login/', credentials);
    return response.data;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

export const register = async (userData: any): Promise<any> => {
  try {
    const response = await authApi.post('/auth/register/', userData);
    return response.data;
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
};

export const fetchCurrentUser = async (): Promise<User> => {
  // This would typically make an API call to get user info
  // For now, we'll return a mock user based on localStorage
  const storedUser = localStorage.getItem('sc_user');
  if (storedUser) {
    return JSON.parse(storedUser);
  }
  throw new Error('No user data found');
};