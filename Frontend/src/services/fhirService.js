import apiClient from '../api/apiClient.js';

export const fhirService = {
  importPatient: (fhirPatientId) => apiClient.post('/api/fhir/import/patient', { fhirPatientId }).then((res) => res.data),
  sync: () => apiClient.post('/api/fhir/sync').then((res) => res.data),
  resources: (patientId) => apiClient.get(`/api/fhir/resources/${patientId}`).then((res) => res.data),
  validate: (patientId) => apiClient.post('/api/fhir/validate', { patientId }).then((res) => res.data),
};