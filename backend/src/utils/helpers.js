import crypto from 'crypto';

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/['"’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateOrderNumber() {
  const date = new Date();
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(
    date.getDate()
  ).padStart(2, '0')}`;
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `UMP-${stamp}-${rand}`;
}

export function generateSku(name = '', model = '') {
  const base = `${name} ${model}`.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 10);
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${base || 'PRD'}-${rand}`;
}

export function paginationMeta(total, page, limit) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    pages,
    hasNext: page < pages,
    hasPrev: page > 1,
  };
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}
