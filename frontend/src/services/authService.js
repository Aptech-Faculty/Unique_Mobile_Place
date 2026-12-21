import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  updateProfile: (payload) => api.put('/auth/profile', payload),
  changePassword: (payload) => api.put('/auth/password', payload),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  getAddresses: () => api.get('/users/me/addresses'),
  addAddress: (payload) => api.post('/users/me/addresses', payload),
  updateAddress: (id, payload) => api.put(`/users/me/addresses/${id}`, payload),
  deleteAddress: (id) => api.delete(`/users/me/addresses/${id}`),
};
