import apiClient from '../api/apiClient.js';

export const healthTwinService = {
  get: (patientId) => apiClient.get(`/api/twins/${patientId}`).then((res) => res.data),
  create: (payload) => apiClient.post('/api/twins', payload).then((res) => res.data),
  update: (patientId, payload) => apiClient.put(`/api/twins/${patientId}`, payload).then((res) => res.data),
  score: (patientId) => apiClient.get(`/api/twins/${patientId}/health-score`).then((res) => res.data),
};