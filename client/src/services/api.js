import axios from 'axios';

const USER_URL = import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:5001';
const EVENT_URL = import.meta.env.VITE_EVENT_SERVICE_URL || 'http://localhost:5002';
const REG_URL = import.meta.env.VITE_REGISTRATION_SERVICE_URL || 'http://localhost:5003';
const NOTIF_URL = import.meta.env.VITE_NOTIFICATION_SERVICE_URL || 'http://localhost:5004';

const createInstance = (baseURL) => {
  const instance = axios.create({ baseURL });
  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('ems_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  instance.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401) {
        localStorage.removeItem('ems_token');
        localStorage.removeItem('ems_user');
        window.location.href = '/login';
      }
      return Promise.reject(err);
    }
  );
  return instance;
};

export const userAPI = createInstance(USER_URL);
export const eventAPI = createInstance(EVENT_URL);
export const registrationAPI = createInstance(REG_URL);
export const notificationAPI = createInstance(NOTIF_URL);

// Auth
export const authService = {
  register: (data) => userAPI.post('/api/auth/register', data),
  login: (data) => userAPI.post('/api/auth/login', data),
};

// Users
export const userService = {
  getProfile: () => userAPI.get('/api/users/profile'),
  updateProfile: (data) => userAPI.put('/api/users/profile', data),
};

// Events
export const eventService = {
  getAll: (params) => eventAPI.get('/api/events', { params }),
  getById: (id) => eventAPI.get(`/api/events/${id}`),
  create: (data) => eventAPI.post('/api/events', data),
  update: (id, data) => eventAPI.put(`/api/events/${id}`, data),
  delete: (id) => eventAPI.delete(`/api/events/${id}`),
};

// Registrations
export const registrationService = {
  register: (eventId) => registrationAPI.post('/api/registrations', { eventId }),
  unregister: (eventId) => registrationAPI.delete(`/api/registrations/${eventId}`),
  getUserRegistrations: () => registrationAPI.get('/api/registrations/user'),
  checkRegistration: (eventId) => registrationAPI.get(`/api/registrations/check/${eventId}`),
  getEventRegistrations: (eventId) => registrationAPI.get(`/api/registrations/event/${eventId}`),
};

// Notifications
export const notificationService = {
  getAll: () => notificationAPI.get('/api/notifications'),
  getUnreadCount: () => notificationAPI.get('/api/notifications/unread-count'),
  markAsRead: (id) => notificationAPI.put(`/api/notifications/${id}/read`),
  markAllAsRead: () => notificationAPI.put('/api/notifications/read-all'),
};
