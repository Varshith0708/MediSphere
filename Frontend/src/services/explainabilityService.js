import apiClient from '../api/apiClient.js';

export const explainabilityService = {
  history: (patientId) => apiClient.get(`/api/explanations/${patientId}/history`).then((res) => res.data),
  byPrediction: (predictionId) => apiClient.get(`/api/explanations/prediction/${predictionId}`).then((res) => res.data),
};
