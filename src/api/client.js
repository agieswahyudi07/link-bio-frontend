import axios from 'axios';
import router from '@/router';

// Create API client
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to attach the Sanctum bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error normalization and 401 handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const response = error.response;

    // Normalize validation and application errors
    let errorData = {
      message: 'An unexpected error occurred.',
      errors: {},
      status: error.response ? error.response.status : 500
    };

    if (response && response.data) {
      errorData.message = response.data.message || errorData.message;
      errorData.errors = response.data.errors || {};
    }

    // Handled 401 Unauthorized: clear token and redirect to login
    if (response && response.status === 401) {
      localStorage.removeItem('auth_token');
      // Only redirect if not already on login or register page
      const currentRoute = router.currentRoute.value;
      if (currentRoute.name !== 'login' && currentRoute.name !== 'register') {
        router.push({ name: 'login' });
      }
    }

    return Promise.reject(errorData);
  }
);

export default apiClient;
