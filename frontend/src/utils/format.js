export function formatPrice(value, currency = 'PKR') {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  const formatted = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(amount);
  if (currency === 'PKR') return `Rs ${formatted}`;
  return `${currency} ${formatted}`;
}

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

export function discountPercent(price, discountPrice) {
  if (!discountPrice || !price || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');
}

export function titleCase(value = '') {
  return value.replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
