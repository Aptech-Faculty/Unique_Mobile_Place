import api from './api';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard'),

  // Products
  products: (params) => api.get('/products/admin/list', { params }),
  product: (id) => api.get(`/products/admin/${id}`),
  createProduct: (payload) => api.post('/products', payload),
  updateProduct: (id, payload) => api.put(`/products/${id}`, payload),
  deleteProduct: (id) => api.delete(`/products/${id}`),

  // Brands
  brands: () => api.get('/brands/admin/all'),
  createBrand: (payload) => api.post('/brands', payload),
  updateBrand: (id, payload) => api.put(`/brands/${id}`, payload),
  deleteBrand: (id) => api.delete(`/brands/${id}`),

  // Categories
  categories: () => api.get('/categories/admin/all'),
  createCategory: (payload) => api.post('/categories', payload),
  updateCategory: (id, payload) => api.put(`/categories/${id}`, payload),
  deleteCategory: (id) => api.delete(`/categories/${id}`),

  // Orders
  orders: (params) => api.get('/orders/admin/all', { params }),
  order: (id) => api.get(`/orders/admin/${id}`),
  updateOrderStatus: (id, payload) => api.put(`/orders/admin/${id}/status`, payload),

  // Customers
  customers: (params) => api.get('/admin/customers', { params }),
  customer: (id) => api.get(`/admin/customers/${id}`),
  setCustomerActive: (id, isActive) => api.put(`/admin/customers/${id}/status`, { isActive }),

  // Reviews
  reviews: (params) => api.get('/reviews/admin/all', { params }),
  setReviewApproval: (id, isApproved) => api.put(`/reviews/admin/${id}/approval`, { isApproved }),
  deleteReview: (id) => api.delete(`/reviews/admin/${id}`),

  // Coupons
  coupons: () => api.get('/coupons'),
  createCoupon: (payload) => api.post('/coupons', payload),
  updateCoupon: (id, payload) => api.put(`/coupons/${id}`, payload),
  deleteCoupon: (id) => api.delete(`/coupons/${id}`),

  // Content
  banners: () => api.get('/content/banners/admin'),
  createBanner: (payload) => api.post('/content/banners', payload),
  updateBanner: (id, payload) => api.put(`/content/banners/${id}`, payload),
  deleteBanner: (id) => api.delete(`/content/banners/${id}`),
  testimonials: () => api.get('/content/testimonials/admin'),
  createTestimonial: (payload) => api.post('/content/testimonials', payload),
  updateTestimonial: (id, payload) => api.put(`/content/testimonials/${id}`, payload),
  deleteTestimonial: (id) => api.delete(`/content/testimonials/${id}`),

  // Subscribers
  subscribers: () => api.get('/newsletter'),
  deleteSubscriber: (id) => api.delete(`/newsletter/${id}`),

  // Settings
  settings: () => api.get('/settings/admin'),
  updateSettings: (payload) => api.put('/settings/admin', payload),

  // Uploads
  uploadImage: (file, onProgress) => {
    const form = new FormData();
    form.append('image', file);
    return api.post('/upload/image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => onProgress?.(Math.round((e.loaded * 100) / (e.total || 1))),
    });
  },
  deleteImage: (url) => api.delete('/upload/image', { params: { url } }),
};
