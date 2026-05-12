/**
 * BouziCars — API Services Layer
 * All backend calls abstracted into clean functions.
 */
import api from '../api/axios';

/* ─────────── Auth ─────────── */
export const authService = {
  login: (data) => api.post('/login', data),
  register: (data) => api.post('/register', data),
};

/* ─────────── Cars (Public) ─────────── */
export const carService = {
  getAll: () => api.get('/cars'),
  getById: (id) => api.get(`/cars/${id}`),
};

/* ─────────── Agencies (Public) ─────────── */
export const agencyService = {
  getAll: () => api.get('/agences'),
};

/* ─────────── Reviews (Public) ─────────── */
export const reviewService = {
  getAll: () => api.get('/reviews'),
  submit: (data) => api.post('/reviews', data),
};

/* ─────────── Contact (Public) ─────────── */
export const contactService = {
  submit: (data) => api.post('/contact', data),
};

/* ─────────── Profile (User) ─────────── */
export const profileService = {
  get: () => api.get('/profile'),
  update: (data) => api.put('/profile', data),
};

/* ─────────── Reservations (User) ─────────── */
export const reservationService = {
  create: (data) => api.post('/reservations', data),
  getAll: () => api.get('/reservations'),
  getById: (id) => api.get(`/reservations/${id}`),
  cancel: (id) => api.put(`/reservations/${id}/cancel`),
};

/* ─────────── Documents (User) ─────────── */
export const documentService = {
  upload: (formData) => api.post('/upload/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

/* ─────────── Loyalty (User) ─────────── */
export const loyaltyService = {
  getPoints: () => api.get('/loyalty/points'),
};

/* ─────────── Notifications (User) ─────────── */
export const notificationService = {
  getAll: () => api.get('/notifications'),
  markAllRead: () => api.put('/notifications/read'),
  markRead: (id) => api.put(`/notifications/${id}`),
};

/* ─────────── Admin: Statistics ─────────── */
export const adminStatsService = {
  get: () => api.get('/admin/statistics'),
};

/* ─────────── Admin: Cars ─────────── */
export const adminCarService = {
  getAll: () => api.get('/admin/cars'),
  create: (data) => api.post('/admin/cars', data),
  update: (id, data) => api.put(`/admin/cars/${id}`, data),
  delete: (id) => api.delete(`/admin/cars/${id}`),
  uploadImage: (carId, formData) => api.post(`/admin/cars/upload-image?carId=${carId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

/* ─────────── Admin: Reservations ─────────── */
export const adminReservationService = {
  getAll: () => api.get('/admin/reservations'),
  updateStatus: (id, status) => api.put(`/admin/reservations/${id}/status`, { status }),
};

/* ─────────── Admin: Users ─────────── */
export const adminUserService = {
  getAll: (page = 1, size = 10) => api.get(`/admin/users?page=${page}&size=${size}`),
  verify: (id, verified) => api.put(`/admin/users/${id}/verify`, { verified }),
  delete: (id) => api.delete(`/admin/users/${id}`),
};

/* ─────────── Admin: Reviews ─────────── */
export const adminReviewService = {
  toggleShow: (id, shows) => api.put(`/admin/reviews/${id}/show`, { shows }),
};

/* ─────────── Admin: Agencies ─────────── */
export const adminAgencyService = {
  create: (data) => api.post('/admin/agences', data),
  update: (id, data) => api.put(`/admin/agences/${id}`, data),
  delete: (id) => api.delete(`/admin/agences/${id}`),
};
