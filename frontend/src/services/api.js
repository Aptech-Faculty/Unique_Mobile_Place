import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 20000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'The request took too long. Please try again.'
        : 'Network error. Please check your connection and try again.');
    error.friendlyMessage = message;
    error.details = error.response?.data?.details;
    return Promise.reject(error);
  }
);

export default api;
