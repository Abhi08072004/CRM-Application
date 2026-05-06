import axios from 'axios';

const BASE_URL = 'http://localhost:5117/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  params: {
    _t: Date.now()
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crm_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

// Auth API
export const authApi = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// Customer API
export const customerApi = {
  getAll: () => api.get('/customer'),
  getById: (id) => api.get(`/customer/${id}`),
  create: (data) => api.post('/customer', data),
  delete: (id) => api.delete(`/customer/${id}`),
};

// Contact API
export const contactApi = {
  getByCustomerId: (customerId) => api.get(`/contact/customer/${customerId}`),
  create: (data) => api.post('/contact', data),
};

// Note API
export const noteApi = {
  getByContactId: (contactId) => api.get(`/notes/contact/${contactId}`),
  create: (data) => api.post('/notes', data),
};

// Ticket API
export const ticketApi = {
  getAll: () => api.get('/tickets'),
  getByCustomerId: (customerId) => api.get(`/tickets/customer/${customerId}`),
  create: (data) => api.post('/tickets', data),
  assign: (id, userId) => api.put(`/tickets/${id}/assign`, { userId }),
  close: (id) => api.put(`/tickets/${id}/close`),
  getReplies: (id) => api.get(`/tickets/${id}/replies`),
  addReply: (id, data) => api.post(`/tickets/${id}/reply`, data),
};

// Email API
export const emailApi = {
  getByContactId: (contactId) => api.get(`/emails/contact/${contactId}`),
  send: (data) => api.post('/emails/send', data),
};
