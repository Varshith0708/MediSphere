import { useCallback, useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  MdCheckCircle,
  MdCloudDownload,
  MdPlayArrow,
  MdScience,
  MdSync,
  MdVerified,
} from 'react-icons/md';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import InfoCard from '../components/InfoCard.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { fhirService } from '../services/fhirService.js';
import { patientService } from '../services/patientService.js';
import { fullName, normalizeError } from '../utils/formatters.js';

function ActionCard({ title, description, icon, buttonLabel, onClick, loading, loadingLabel, color = 'primary' }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
          <Box sx={{ color: `${color}.main`, fontSize: 28, display: 'grid', placeItems: 'center' }}>
            {icon}
          </Box>
          <Typography variant="h6">{title}</Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
          {description}
        </Typography>
        <Button
          variant="contained"
          color={color}
          fullWidth
          onClick={onClick}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
        >
          {loading ? loadingLabel : buttonLabel}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function FhirPage() {
  const { showNotification } = useNotification();
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState('');

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [resources, setResources] = useState(null);
  const [resourcesLoading, setResourcesLoading] = useState(false);
  const [resourcesError, setResourcesError] = useState('');

  const [fhirPatientId, setFhirPatientId] = useState('');
  const [importing, setImporting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);

  useEffect(() => {
    patientService
      .list()
      .then(setPatients)
      .catch((err) => setPatientsError(normalizeError(err)))
      .finally(() => setPatientsLoading(false));
  }, []);

  const loadResources = useCallback(async (patient) => {
    if (!patient) return;
    setResourcesLoading(true);
    setResourcesError('');
    setResources(null);
    try {
      const data = await fhirService.resources(patient.patientId);
      setResources(data);
    } catch (err) {
      if (err?.response?.status === 404) {
        setResources(null);
      } else {
        setResourcesError(normalizeError(err));
      }
    } finally {
      setResourcesLoading(false);
    }
  }, []);

  const handlePatientChange = (_, patient) => {
    setSelectedPatient(patient);
    setResources(null);
    setValidationResult(null);
    setResourcesError('');
    if (patient) loadResources(patient);
  };

  const handleImport = async () => {
    if (!fhirPatientId.trim()) {
      showNotification('Enter a FHIR Patient ID to import.', 'warning');
      return;
    }
    setImporting(true);
    try {
      await fhirService.importPatient(fhirPatientId.trim());
      showNotification('FHIR patient imported successfully.', 'success');
      setFhirPatientId('');
      if (selectedPatient) loadResources(selectedPatient);
    } catch (err) {
      showNotification(normalizeError(err), 'error');
    } finally {
      setImporting(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fhirService.sync();
      showNotification('FHIR sync completed successfully.', 'success');
      if (selectedPatient) loadResources(selectedPatient);
    } catch (err) {
      showNotification(normalizeError(err), 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleValidate = async () => {
    if (!selectedPatient) {
      showNotification('Select a patient first to validate.', 'warning');
      return;
    }
    setValidating(true);
    setValidationResult(null);
    try {
      const result = await fhirService.validate(selectedPatient.patientId);
      setValidationResult(result);
      showNotification('FHIR validation completed.', 'info');
    } catch (err) {
      showNotification(normalizeError(err), 'error');
    } finally {
      setValidating(false);
    }
  };

  if (patientsLoading) return <LoadingState label="Loading patients" />;
  if (patientsError) return <ErrorState message={patientsError} />;

  return (
    <Box>
      <PageHeader
        title="FHIR Tools"
        subtitle="Import, synchronize, and validate HL7 FHIR healthcare resources"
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

      {/* FHIR Actions */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
        {/* Import Patient */}
        <Card variant="outlined">
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
              <Box sx={{ color: 'primary.main', fontSize: 28, display: 'grid', placeItems: 'center' }}>
                <MdCloudDownload />
              </Box>
              <Typography variant="h6">Import Patient</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Import a patient from a remote FHIR server using their FHIR Patient ID.
            </Typography>
            <TextField
              label="FHIR Patient ID"
              value={fhirPatientId}
              onChange={(e) => setFhirPatientId(e.target.value)}
              fullWidth
              sx={{ mb: 1.5 }}
              placeholder="e.g. patient-12345"
            />
            <Button
              variant="contained"
              fullWidth
              onClick={handleImport}
              disabled={importing}
              startIcon={importing ? <CircularProgress size={16} color="inherit" /> : <MdCloudDownload />}
            >
              {importing ? 'Importing…' : 'Import Patient'}
            </Button>
          </CardContent>
        </Card>

        {/* Sync */}
        <ActionCard
          title="Sync FHIR"
          description="Synchronize all local patient data with the remote FHIR server to keep records up to date."
          icon={<MdSync />}
          buttonLabel="Sync Now"
          loadingLabel="Syncing…"
          onClick={handleSync}
          loading={syncing}
          color="secondary"
        />

        {/* Validate */}
        <ActionCard
          title="Validate FHIR"
          description="Validate the FHIR resources for the selected patient against the FHIR specification."
          icon={<MdVerified />}
          buttonLabel="Validate Resources"
          loadingLabel="Validating…"
          onClick={handleValidate}
          loading={validating}
        />
      </Box>

      {/* Validation Result */}
      {validationResult && (
        <Card sx={{ mb: 3, border: '1px solid', borderColor: 'success.main' }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
              <MdCheckCircle color="#2e7d32" size={22} />
              <Typography variant="h6" color="success.main">
                Validation Result
              </Typography>
            </Stack>
            <Divider sx={{ mb: 2 }} />
            <Box component="pre" sx={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 13 }}>
              {JSON.stringify(validationResult, null, 2)}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* FHIR Resources */}
      {selectedPatient && resourcesLoading && <LoadingState label="Loading FHIR resources" />}
      {selectedPatient && !resourcesLoading && resourcesError && (
        <ErrorState message={resourcesError} onRetry={() => loadResources(selectedPatient)} />
      )}

      {selectedPatient && !resourcesLoading && !resourcesError && (
        <InfoCard title={`FHIR Resources — ${selectedPatient.patientId}`}>
          {resources ? (
            <Box component="pre" sx={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: 13, maxHeight: 480, overflowY: 'auto' }}>
              {JSON.stringify(resources, null, 2)}
            </Box>
          ) : (
            <EmptyState
              title="No FHIR resources"
              message="Import this patient or sync to populate FHIR resources."
            />
          )}
        </InfoCard>
      )}

      {!selectedPatient && (
        <InfoCard title="FHIR Resources">
          <EmptyState
            title="Select a patient"
            message="Choose a patient above to view their FHIR resources."
          />
        </InfoCard>
      )}
    </Box>
  );
}
