import api from './api';

export const shippingService = {
  calculateQuote: (payload) => api.post('/shipping/quote', payload).then((r) => r.data),
  trackShipment: (trackingNumber) =>
    api.get(`/shipping/track/${encodeURIComponent(trackingNumber)}`).then((r) => r.data),
};

export const adminService = {
  getDashboardStats: () => api.get('/admin/stats').then((r) => r.data),
  getUsers: () => api.get('/admin/users').then((r) => r.data),
  approveTradeAccount: (userId, approved = true) =>
    api.patch(`/admin/users/${userId}/trade-status`, { isTradeApproved: approved }).then((r) => r.data),
};
