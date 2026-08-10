import apiClient from '../api/apiClient.js';

export const vitalsService = {
  latest: (patientId) => apiClient.get(`/api/vitals/${patientId}/latest`).then((res) => res.data),
  history: (patientId) => apiClient.get(`/api/vitals/${patientId}/history`).then((res) => res.data),
  add: (payload) => apiClient.post('/api/vitals', payload).then((res) => res.data),
  publish: (payload) => apiClient.post('/api/vitals/publish', payload).then((res) => res.data),
  setSimulationMode: (patientId, mode) => apiClient.post(`/api/vitals/simulation/mode/${patientId}`, { mode }).then((res) => res.data),
};