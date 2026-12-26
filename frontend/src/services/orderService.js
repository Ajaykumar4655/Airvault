import api from './api';

export const orderService = {
  createOrder: (payload) => api.post('/orders', payload).then((r) => r.data),
  getMyOrders: () => api.get('/orders/my').then((r) => r.data),
  getOrderById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  getAllOrders: (params = {}) => api.get('/orders', { params }).then((r) => r.data),
  updateOrderStatus: (id, payload) =>
    api.patch(`/orders/${id}/status`, payload).then((r) => r.data),
};
