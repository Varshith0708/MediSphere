import { useCallback, useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  MdFavorite,
  MdOpacity,
  MdSpeed,
  MdThermostat,
  MdWaves,
} from 'react-icons/md';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { patientService } from '../services/patientService.js';
import { vitalsService } from '../services/vitalsService.js';
import { formatDateTime, fullName, normalizeError } from '../utils/formatters.js';
import VitalsForm from './VitalsForm.jsx';
import VitalsHistory from './VitalsHistory.jsx';

function VitalMetricCard({ icon, label, value, unit, color = 'primary.main' }) {
  return (
    <Card variant="outlined" sx={{ flex: 1 }}>
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
          <Box sx={{ color, fontSize: 24, display: 'grid', placeItems: 'center' }}>{icon}</Box>
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            {label}
          </Typography>
        </Stack>
        <Typography variant="h5" fontWeight={700}>
          {value != null ? value : '—'}
          {value != null && unit && (
            <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
              {unit}
            </Typography>
          )}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function VitalsPage() {
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState('');

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [latestVitals, setLatestVitals] = useState(null);
  const [history, setHistory] = useState([]);
  const [vitalsLoading, setVitalsLoading] = useState(false);
  const [vitalsError, setVitalsError] = useState('');

  useEffect(() => {
    setPatientsLoading(true);
    patientService
      .list()
      .then(setPatients)
      .catch((err) => setPatientsError(normalizeError(err)))
      .finally(() => setPatientsLoading(false));
  }, []);

  const loadVitals = useCallback(async (patient) => {
    if (!patient) return;
    setVitalsLoading(true);
    setVitalsError('');
    try {
      const [latest, hist] = await Promise.allSettled([
        vitalsService.latest(patient.patientId),
        vitalsService.history(patient.patientId),
      ]);
      setLatestVitals(latest.status === 'fulfilled' ? latest.value : null);
      setHistory(hist.status === 'fulfilled' ? hist.value : []);
    } catch (err) {
      setVitalsError(normalizeError(err));
    } finally {
      setVitalsLoading(false);
    }
  }, []);

  const handlePatientChange = (_, patient) => {
    setSelectedPatient(patient);
    setLatestVitals(null);
    setHistory([]);
    if (patient) loadVitals(patient);
  };

  const handleVitalsSaved = () => {
    if (selectedPatient) loadVitals(selectedPatient);
  };

  if (patientsLoading) return <LoadingState label="Loading patients" />;
  if (patientsError) return <ErrorState message={patientsError} />;

  return (
    <Box>
      <PageHeader
        title="Vitals Workspace"
        subtitle="Record and review patient vitals in real time"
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
          message="Select a patient above to view and record their vitals."
        />
      )}

      {selectedPatient && vitalsLoading && <LoadingState label="Loading vitals" />}

      {selectedPatient && !vitalsLoading && vitalsError && (
        <ErrorState message={vitalsError} onRetry={() => loadVitals(selectedPatient)} />
      )}

      {selectedPatient && !vitalsLoading && !vitalsError && (
        <Grid container spacing={2}>
          {/* Latest vitals snapshot */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Stack
                  direction="row"
                  sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
                >
                  <Typography variant="h6">Latest Vitals</Typography>
                  {latestVitals?.timestamp && (
                    <Chip
                      label={`Recorded: ${formatDateTime(latestVitals.timestamp)}`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Stack>
                <Divider sx={{ mb: 2 }} />
                {latestVitals ? (
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 2,
                    }}
                  >
                    <VitalMetricCard
                      icon={<MdFavorite />}
                      label="Heart Rate"
                      value={latestVitals.heartRate}
                      unit="bpm"
                      color="error.main"
                    />
                    <VitalMetricCard
                      icon={<MdSpeed />}
                      label="Blood Pressure"
                      value={latestVitals.bloodPressure}
                      color="primary.main"
                    />
                    <VitalMetricCard
                      icon={<MdThermostat />}
                      label="Temperature"
                      value={latestVitals.temperature}
                      unit="°F"
                      color="warning.main"
                    />
                    <VitalMetricCard
                      icon={<MdWaves />}
                      label="Respiration Rate"
                      value={latestVitals.respirationRate}
                      unit="bpm"
                      color="info.main"
                    />
                    <VitalMetricCard
                      icon={<MdOpacity />}
                      label="SpO₂"
                      value={latestVitals.oxygenSaturation}
                      unit="%"
                      color={
                        latestVitals.oxygenSaturation >= 95
                          ? 'success.main'
                          : latestVitals.oxygenSaturation >= 90
                            ? 'warning.main'
                            : 'error.main'
                      }
                    />
                  </Box>
                ) : (
                  <EmptyState
                    title="No vitals recorded"
                    message="This patient has no vitals on record. Use the form below to add their first reading."
                  />
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Add Vitals Form */}
          <Grid item xs={12} lg={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <VitalsForm
                  patientId={selectedPatient.patientId}
                  onSaved={handleVitalsSaved}
                />
              </CardContent>
            </Card>
          </Grid>

          {/* History Table */}
          <Grid item xs={12} lg={6}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <VitalsHistory history={history} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
