import apiClient from '../api/apiClient.js';

export const patientService = {
  list: () => apiClient.get('/api/patients').then((res) => res.data),
  getAll: () => apiClient.get('/api/patients').then((res) => res.data),
  get: (patientId) => apiClient.get(`/api/patients/${patientId}`).then((res) => res.data),
  create: (payload) => apiClient.post('/api/patients', payload).then((res) => res.data),
  update: (patientId, payload) => apiClient.put(`/api/patients/${patientId}`, payload).then((res) => res.data),
};