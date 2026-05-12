/**
 * BouziCars — Utility Helpers
 */

/** Decode JWT payload without a library */
export function decodeToken(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload;
  } catch {
    return null;
  }
}

/** Check if JWT is expired */
export function isTokenExpired(token) {
  const payload = decodeToken(token);
  if (!payload?.exp) return true;
  return Date.now() >= payload.exp * 1000;
}

/** Format price in Moroccan Dirhams */
export function formatPrice(amount) {
  return new Intl.NumberFormat('fr-MA', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' DH';
}

/** Format date to human-readable */
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Format date + time */
export function formatDateTime(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Calculate number of days between two dates */
export function calcDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/** Calculate total price (uses discounted price if available) */
export function calcTotalPrice(car, startDate, endDate) {
  const days = calcDays(startDate, endDate);
  const pricePerDay = car.prixReduit || car.prixActuel;
  return days * pricePerDay;
}

/** Get car image URL — adjust based on your upload server */
export function getCarImageUrl(imagePath) {
  if (!imagePath) return '/placeholder-car.svg';
  if (imagePath.startsWith('http')) return imagePath;
  return `http://localhost:8081/api/uploads/${imagePath}`;
}

/** Get generic file/document URL */
export function getFileUrl(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `http://localhost:8081/api/uploads/${path}`;
}

/** Truncate text with ellipsis */
export function truncate(str, maxLen = 100) {
  if (!str) return '';
  return str.length > maxLen ? str.substring(0, maxLen) + '…' : str;
}

/** Debounce function */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/** Classname merge utility */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/** Extract error message from API response */
export function getApiError(error) {
  const data = error?.response?.data;
  if (data?.errors?.length) return data.errors.join(', ');
  if (data?.message) return data.message;
  return error?.message || 'An unexpected error occurred';
}
