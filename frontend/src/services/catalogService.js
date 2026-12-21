import api from './api';

export const productService = {
  list: (params) => api.get('/products', { params }),
  bySlug: (slug) => api.get(`/products/${slug}`),
  suggestions: (q) => api.get('/products/suggestions', { params: { q } }),
};

export const categoryService = {
  list: () => api.get('/categories'),
  bySlug: (slug) => api.get(`/categories/${slug}`),
};

export const brandService = {
  list: () => api.get('/brands'),
  bySlug: (slug) => api.get(`/brands/${slug}`),
};

export const reviewService = {
  forProduct: (productId, params) => api.get(`/reviews/product/${productId}`, { params }),
  create: (productId, payload) => api.post(`/reviews/product/${productId}`, payload),
};

export const newsletterService = {
  subscribe: (email) => api.post('/newsletter/subscribe', { email }),
};

export const settingsService = {
  public: () => api.get('/settings/public'),
  banners: (placement) => api.get('/content/banners/public', { params: placement ? { placement } : {} }),
  testimonials: () => api.get('/content/testimonials/public'),
};
