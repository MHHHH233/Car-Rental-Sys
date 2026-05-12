/**
 * BouziCars — Application Constants
 */

/* Reservation statuses */
export const RESERVATION_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

export const STATUS_COLORS = {
  PENDING: { bg: 'bg-amber-100', text: 'text-amber-800', badge: 'badge-pending' },
  CONFIRMED: { bg: 'bg-blue-100', text: 'text-blue-800', badge: 'badge-confirmed' },
  ACTIVE: { bg: 'bg-emerald-100', text: 'text-emerald-800', badge: 'badge-active' },
  COMPLETED: { bg: 'bg-neutral-100', text: 'text-neutral-700', badge: 'badge-completed' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', badge: 'badge-cancelled' },
};

/* Gearbox types */
export const GEARBOX_OPTIONS = ['MANUAL', 'AUTOMATIC'];

/* Document types for upload */
export const DOCUMENT_TYPES = [
  { key: 'CIN_RECTO', label: 'CIN Recto (Front)' },
  { key: 'CIN_VERSO', label: 'CIN Verso (Back)' },
  { key: 'PASSPORT', label: 'Passport' },
  { key: 'PERMIS', label: 'Driver License' },
];

/* User roles */
export const ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN',
};

/* Loyalty tiers */
export const LOYALTY_TIERS = [
  { points: 100, reward: '50 DH Discount', icon: '🎫' },
  { points: 200, reward: 'Free Upgrade', icon: '⬆️' },
  { points: 500, reward: '1 Free Rental Day', icon: '🎁' },
];

/* Navigation items */
export const NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Cars', path: '/cars' },
  { label: 'Agencies', path: '/agencies' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export const DASHBOARD_NAV = [
  { label: 'Overview', path: '/dashboard' },
  { label: 'My Reservations', path: '/dashboard/reservations' },
  { label: 'Documents', path: '/dashboard/documents' },
  { label: 'Loyalty Points', path: '/dashboard/loyalty' },
  { label: 'Notifications', path: '/dashboard/notifications' },
  { label: 'Profile', path: '/dashboard/profile' },
];

export const ADMIN_NAV = [
  { label: 'Analytics', path: '/admin' },
  { label: 'Reservations', path: '/admin/reservations' },
  { label: 'Cars', path: '/admin/cars' },
  { label: 'Users', path: '/admin/users' },
  { label: 'Reviews', path: '/admin/reviews' },
  { label: 'Agencies', path: '/admin/agencies' },
];

/* Max file size 5MB */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/* Accepted file types */
export const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
