const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || '';

export function resolveImage(path, fallback = '/images/placeholder.svg') {
  if (!path) return fallback;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) return path;
  if (path.startsWith('/uploads')) return `${API_ORIGIN}${path}`;
  return path;
}

export const FALLBACK_PRODUCT_IMAGE = '/images/placeholder.svg';
