import axios from 'axios';

const API_URL = '/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

let isRedirecting = false; // ✅ prevent infinite redirects

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log('Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Response Error:', error.response?.status, error.config?.url);
    
    // Handle subscription expired error
    if (error.response?.status === 403 && error.response?.data?.code === 'SUBSCRIPTION_EXPIRED') {
      // Clear token and redirect to login with message
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Show error message
      const message = error.response?.data?.message || 'Your organisation subscription has expired. Please contact your administrator.';
      
      // Store message to show on login page
      sessionStorage.setItem('subscription_error', message);
      
      window.location.href = '/login';
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;