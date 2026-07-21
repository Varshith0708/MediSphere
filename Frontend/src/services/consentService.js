import apiClient from '../api/apiClient.js';

export const consentService = {
  get: (patientId) => apiClient.get(`/api/consents/${patientId}`).then((res) => res.data),
  create: (payload) => apiClient.post('/api/consents', payload).then((res) => res.data),
  update: (consentId, payload) => apiClient.put(`/api/consents/${consentId}`, payload).then((res) => res.data),
  revoke: (consentId) => apiClient.patch(`/api/consents/${consentId}/revoke`).then((res) => res.data),
};