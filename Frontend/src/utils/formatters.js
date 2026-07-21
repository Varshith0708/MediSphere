export function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date);
}

export function formatDateTime(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export function fullName(patient) {
  const name = [patient?.firstName, patient?.lastName].filter(Boolean).join(' ');
  return name || patient?.patientId || 'Unknown patient';
}

export function calculateAge(dob) {
  if (!dob) return 'Not available';
  const birthDate = new Date(dob);
  if (Number.isNaN(birthDate.getTime())) return 'Not available';
  const diff = Date.now() - birthDate.getTime();
  return Math.abs(new Date(diff).getUTCFullYear() - 1970);
}

export function calculateBmi(heightCm, weightKg) {
  const height = Number(heightCm);
  const weight = Number(weightKg);
  if (!height || !weight) return null;
  const meters = height / 100;
  return Number((weight / (meters * meters)).toFixed(1));
}

export function consentIsActive(consent) {
  if (!consent) return false;
  if (String(consent.status || '').toUpperCase() !== 'ACTIVE') return false;
  if (!consent.expiryDate) return true;
  return new Date(consent.expiryDate) >= new Date();
}

export function isToday(value) {
  if (!value) return false;
  const date = new Date(value);
  const now = new Date();
  return date.getFullYear() === now.getFullYear()
    && date.getMonth() === now.getMonth()
    && date.getDate() === now.getDate();
}

export function healthScoreLabel(score) {
  const value = Number(score);
  if (Number.isNaN(value)) return 'Unknown';
  if (value >= 80) return 'Stable';
  if (value >= 60) return 'Monitor';
  return 'High risk';
}

export function normalizeError(error) {
  const status = error?.response?.status;
  const data = error?.response?.data;
  if (data && typeof data === 'object') {
    if (data.error_description) return data.error_description;
    if (data.error) return data.error;
    if (data.message) return data.message;
  }
  if (typeof data === 'string' && data.trim()) return data;
  if (status === 400) return 'The request could not be processed. Please check the form values.';
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return 'You do not have permission to perform this action.';
  if (status === 404) return 'The requested record was not found.';
  if (status >= 500) return 'The server is temporarily unavailable. Please try again.';
  return error?.message || 'Something went wrong.';
}