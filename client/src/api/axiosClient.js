import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('stockpilot_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Extracts a clean, user-friendly error message from an API error response.
 */
export function getErrorMessage(error, fallback = 'Something went wrong') {
  const apiError = error?.response?.data?.error;
  if (apiError?.details?.length > 0) {
    return apiError.details.map((d) => d.message).join('. ');
  }
  if (apiError?.message) {
    return apiError.message;
  }
  if (error?.message === 'Network Error') {
    return 'Cannot reach the server. Please check if the backend is running.';
  }
  return fallback;
}

export default axiosClient;
