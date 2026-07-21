import { useCallback, useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  MdCheckCircle,
  MdFolderShared,
  MdSave,
} from 'react-icons/md';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import InfoCard from '../components/InfoCard.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { consentService } from '../services/consentService.js';
import { patientService } from '../services/patientService.js';
import { consentIsActive, formatDate, fullName, normalizeError } from '../utils/formatters.js';

const emptyConsentForm = {
  consentType: '',
  grantedDate: '',
  expiryDate: '',
  status: 'ACTIVE',
};

const CONSENT_TYPES = [
  'DATA_SHARING',
  'RESEARCH',
  'TREATMENT',
  'THIRD_PARTY_ACCESS',
  'MARKETING',
];

function ConsentField({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={700}>{value || 'Not available'}</Typography>
    </Box>
  );
}

export default function ConsentsPage() {
  const { showNotification } = useNotification();
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState('');

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [consent, setConsent] = useState(null);
  const [consentLoading, setConsentLoading] = useState(false);
  const [consentError, setConsentError] = useState('');

  const [form, setForm] = useState(emptyConsentForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    patientService
      .list()
      .then(setPatients)
      .catch((err) => setPatientsError(normalizeError(err)))
      .finally(() => setPatientsLoading(false));
  }, []);

  const loadConsent = useCallback(async (patient) => {
    if (!patient) return;
    setConsentLoading(true);
    setConsentError('');
    try {
      const data = await consentService.get(patient.patientId);
      setConsent(data);
      // Pre-fill edit form with existing data
      setForm({
        consentType: data.consentType || '',
        grantedDate: data.grantedDate || '',
        expiryDate: data.expiryDate || '',
        status: data.status || 'ACTIVE',
      });
    } catch (err) {
      setConsent(null);
      setForm(emptyConsentForm);
      if (err?.response?.status !== 404) {
        setConsentError(normalizeError(err));
      }
    } finally {
      setConsentLoading(false);
    }
  }, []);

  const handlePatientChange = (_, patient) => {
    setSelectedPatient(patient);
    setConsent(null);
    setForm(emptyConsentForm);
    setFormErrors({});
    if (patient) loadConsent(patient);
  };

  const handleChange = (field) => (event) => {
    setForm((curr) => ({ ...curr, [field]: event.target.value }));
    setFormErrors((curr) => ({ ...curr, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.consentType) next.consentType = 'Consent type is required.';
    if (!form.grantedDate) next.grantedDate = 'Granted date is required.';
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        patientId: selectedPatient.patientId,
        ...form,
      };
      if (consent?.consentId) {
        await consentService.update(consent.consentId, payload);
        showNotification('Consent updated successfully.', 'success');
      } else {
        await consentService.create(payload);
        showNotification('Consent granted successfully.', 'success');
      }
      await loadConsent(selectedPatient);
    } catch (err) {
      showNotification(normalizeError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRevoke = async () => {
    if (!consent?.consentId) return;
    setRevoking(true);
    try {
      await consentService.revoke(consent.consentId);
      showNotification('Consent revoked.', 'warning');
      await loadConsent(selectedPatient);
    } catch (err) {
      showNotification(normalizeError(err), 'error');
    } finally {
      setRevoking(false);
    }
  };

  if (patientsLoading) return <LoadingState label="Loading patients" />;
  if (patientsError) return <ErrorState message={patientsError} />;

  return (
    <Box>
      <PageHeader
        title="Consent Management"
        subtitle="Grant, update, and revoke patient data sharing consent"
      />

      {/* Patient Selector */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Select Patient
          </Typography>
          <Autocomplete
            options={patients}
            getOptionLabel={(p) => `${fullName(p)} — ${p.patientId}`}
            value={selectedPatient}
            onChange={handlePatientChange}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Search patient by name or ID"
                placeholder="Start typing to search…"
              />
            )}
            sx={{ maxWidth: 480 }}
          />
        </CardContent>
      </Card>

      {!selectedPatient && (
        <EmptyState
          title="No patient selected"
          message="Select a patient above to manage their consent record."
        />
      )}

      {selectedPatient && consentLoading && <LoadingState label="Loading consent" />}
      {selectedPatient && !consentLoading && consentError && (
        <ErrorState message={consentError} onRetry={() => loadConsent(selectedPatient)} />
      )}

      {selectedPatient && !consentLoading && !consentError && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' }, gap: 2 }}>
          {/* Current Consent Status */}
          <InfoCard
            title="Current Consent Record"
            action={
              consent && consentIsActive(consent) ? (
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={handleRevoke}
                  disabled={revoking}
                  startIcon={revoking ? <CircularProgress size={14} color="inherit" /> : null}
                >
                  {revoking ? 'Revoking…' : 'Revoke'}
                </Button>
              ) : null
            }
          >
            {consent ? (
              <Stack spacing={2}>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Chip
                    label={consentIsActive(consent) ? 'ACTIVE' : consent.status || 'UNKNOWN'}
                    color={consentIsActive(consent) ? 'success' : 'default'}
                    icon={consentIsActive(consent) ? <MdCheckCircle /> : <MdFolderShared />}
                  />
                </Stack>
                <Divider />
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2 }}>
                  <ConsentField label="Consent Type" value={consent.consentType} />
                  <ConsentField label="Status" value={consent.status} />
                  <ConsentField label="Granted Date" value={formatDate(consent.grantedDate)} />
                  <ConsentField label="Expiry Date" value={formatDate(consent.expiryDate)} />
                  {consent.consentId && (
                    <ConsentField label="Consent ID" value={consent.consentId} />
                  )}
                  <ConsentField label="Patient ID" value={selectedPatient.patientId} />
                </Box>
              </Stack>
            ) : (
              <EmptyState
                title="No consent record"
                message="Use the form to grant initial consent for this patient."
              />
            )}
          </InfoCard>

          {/* Grant / Update Form */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {consent ? 'Update Consent' : 'Grant Consent'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Patient: <strong>{fullName(selectedPatient)}</strong>
              </Typography>
              <Divider sx={{ mb: 2.5 }} />
              <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
                <TextField
                  select
                  label="Consent Type"
                  value={form.consentType}
                  onChange={handleChange('consentType')}
                  error={Boolean(formErrors.consentType)}
                  helperText={formErrors.consentType}
                  required
                >
                  {CONSENT_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type.replace(/_/g, ' ')}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  label="Status"
                  value={form.status}
                  onChange={handleChange('status')}
                >
                  <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                  <MenuItem value="REVOKED">REVOKED</MenuItem>
                  <MenuItem value="EXPIRED">EXPIRED</MenuItem>
                </TextField>
                <TextField
                  label="Granted Date"
                  type="date"
                  value={form.grantedDate}
                  onChange={handleChange('grantedDate')}
                  error={Boolean(formErrors.grantedDate)}
                  helperText={formErrors.grantedDate}
                  InputLabelProps={{ shrink: true }}
                  required
                />
                <TextField
                  label="Expiry Date"
                  type="date"
                  value={form.expiryDate}
                  onChange={handleChange('expiryDate')}
                  InputLabelProps={{ shrink: true }}
                  helperText="Leave blank for no expiry"
                />
                <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <MdSave />}
                    disabled={saving}
                  >
                    {saving ? 'Saving…' : consent ? 'Update Consent' : 'Grant Consent'}
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
}
