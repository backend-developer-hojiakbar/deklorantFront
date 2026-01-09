import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const apiService = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
apiService.interceptors.request.use(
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

// HS Code Search API
export const storeHsCodeSearch = async (searchQuery: string, resultsCount: number) => {
  try {
    const response = await apiService.post('/store-hs-code-search/', {
      search_query: searchQuery,
      results_count: resultsCount,
    });
    return response.data;
  } catch (error) {
    console.error('Error storing HS code search:', error);
    throw error;
  }
};

// HS Code Passport API
export const storeHsCodePassport = async (hsCodeData: any) => {
  try {
    const response = await apiService.post('/store-hs-code-passport/', hsCodeData);
    return response.data;
  } catch (error) {
    console.error('Error storing HS code passport:', error);
    throw error;
  }
};

// Document Generation API
export const storeDocumentGeneration = async (documentData: any) => {
  try {
    const response = await apiService.post('/store-document-generation/', documentData);
    return response.data;
  } catch (error) {
    console.error('Error storing document generation:', error);
    throw error;
  }
};

// Dashboard API
export const getDashboardData = async () => {
  try {
    const response = await apiService.get('/dashboard-data/');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};

// User Templates API
export const getUserTemplates = async () => {
  try {
    const response = await apiService.get('/user-templates/');
    return response.data;
  } catch (error) {
    console.error('Error fetching user templates:', error);
    throw error;
  }
};

export const uploadUserTemplate = async (templateData: any) => {
  try {
    const response = await apiService.post('/user-templates/upload/', templateData);
    return response.data;
  } catch (error) {
    console.error('Error uploading user template:', error);
    throw error;
  }
};

// Generic API calls for ViewSets
export const getApiData = async (endpoint: string) => {
  try {
    const response = await apiService.get(`/${endpoint}/`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    throw error;
  }
};

export const createApiData = async (endpoint: string, data: any) => {
  try {
    const response = await apiService.post(`/${endpoint}/`, data);
    return response.data;
  } catch (error) {
    console.error(`Error creating ${endpoint}:`, error);
    throw error;
  }
};

export const updateApiData = async (endpoint: string, id: string, data: any) => {
  try {
    const response = await apiService.put(`/${endpoint}/${id}/`, data);
    return response.data;
  } catch (error) {
    console.error(`Error updating ${endpoint}:`, error);
    throw error;
  }
};

export const deleteApiData = async (endpoint: string, id: string) => {
  try {
    const response = await apiService.delete(`/${endpoint}/${id}/`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting ${endpoint}:`, error);
    throw error;
  }
};