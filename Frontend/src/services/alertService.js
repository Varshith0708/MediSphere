import apiClient from '../api/apiClient.js';

export const alertService = {
  getAll: (limit = 50) => apiClient.get('/api/alerts', { params: { limit } }).then((res) => res.data),
  getById: (alertId) => apiClient.get(`/api/alerts/${alertId}`).then((res) => res.data),
  getPatientHistory: (patientId) => apiClient.get(`/api/alerts/patient/${patientId}`).then((res) => res.data),
  getActive: () => apiClient.get('/api/alerts/active').then((res) => res.data),
  getCritical: () => apiClient.get('/api/alerts/critical').then((res) => res.data),
  getByStatus: (status) => apiClient.get(`/api/alerts/status/${status}`).then((res) => res.data),
  getBySeverity: (severity) => apiClient.get(`/api/alerts/severity/${severity}`).then((res) => res.data),
  getSummary: () => apiClient.get('/api/alerts/dashboard/summary').then((res) => res.data),
  acknowledge: (alertId, user) => apiClient.patch(`/api/alerts/${alertId}/acknowledge`, null, { params: { user } }).then((res) => res.data),
  resolve: (alertId, user) => apiClient.patch(`/api/alerts/${alertId}/resolve`, null, { params: { user } }).then((res) => res.data),
  escalate: (alertId, user) => apiClient.patch(`/api/alerts/${alertId}/escalate`, null, { params: { user } }).then((res) => res.data),
};
