import apiClient from '../api/apiClient.js';

export const notificationService = {
  getAll: (limit = 50) => apiClient.get('/api/notifications', { params: { limit } }).then((res) => res.data),
  getById: (notificationId) => apiClient.get(`/api/notifications/${notificationId}`).then((res) => res.data),
  getPatientNotifications: (patientId) => apiClient.get(`/api/notifications/patient/${patientId}`).then((res) => res.data),
  getRecipientNotifications: (recipientId) => apiClient.get(`/api/notifications/recipient/${recipientId}`).then((res) => res.data),
  getUnread: () => apiClient.get('/api/notifications/unread').then((res) => res.data),
  markRead: (notificationId) => apiClient.patch(`/api/notifications/${notificationId}/read`).then((res) => res.data),
};
