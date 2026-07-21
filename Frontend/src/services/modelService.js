import apiClient from '../api/apiClient.js';

export const modelService = {
  latest: () => apiClient.get('/api/models/latest').then((res) => res.data),
  history: () => apiClient.get('/api/models/history').then((res) => res.data),
  activate: (version) => apiClient.put(`/api/models/${version}/activate`).then((res) => res.data),
  deactivate: (version) => apiClient.put(`/api/models/${version}/deactivate`).then((res) => res.data),
  download: (version) => apiClient.get(`/api/models/${version}/download`).then((res) => res.data),
};
