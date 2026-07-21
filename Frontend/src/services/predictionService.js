import apiClient from '../api/apiClient.js';

export const predictionService = {
  predict: (patientId, payload) => apiClient.post(`/api/predictions/${patientId}`, payload).then((res) => res.data),
  history: (patientId) => apiClient.get(`/api/predictions/${patientId}/history`).then((res) => res.data),
  latest: (patientId) => apiClient.get(`/api/predictions/${patientId}/latest`).then((res) => res.data),
};
