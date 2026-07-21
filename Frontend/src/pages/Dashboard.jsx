import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Divider, List, ListItem, ListItemText, Stack, Typography } from '@mui/material';
import { MdAdd, MdFavorite, MdFolderShared, MdHealthAndSafety, MdPeople } from 'react-icons/md';
import { Link as RouterLink } from 'react-router-dom';
import ErrorState from '../components/ErrorState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import { consentService } from '../services/consentService.js';
import { healthTwinService } from '../services/healthTwinService.js';
import { patientService } from '../services/patientService.js';
import { vitalsService } from '../services/vitalsService.js';
import { consentIsActive, formatDateTime, fullName, isToday } from '../utils/formatters.js';

export default function Dashboard() {
  const [state, setState] = useState({ loading: true, error: '', patients: [], twins: [], consents: [], vitals: [] });

  const loadDashboard = async () => {
    setState((current) => ({ ...current, loading: true, error: '' }));
    try {
      const patients = await patientService.list();
      const [twinsResults, consentResults, vitalsResults] = await Promise.all([
        Promise.allSettled(patients.map((patient) => healthTwinService.get(patient.patientId))),
        Promise.allSettled(patients.map((patient) => consentService.get(patient.patientId))),
        Promise.allSettled(patients.map((patient) => vitalsService.history(patient.patientId))),
      ]);
      setState({
        loading: false,
        error: '',
        patients,
        twins: twinsResults.filter((result) => result.status === 'fulfilled').map((result) => result.value),
        consents: consentResults.filter((result) => result.status === 'fulfilled').map((result) => result.value),
        vitals: vitalsResults.flatMap((result) => (result.status === 'fulfilled' ? result.value : [])),
      });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error: error.message || 'Unable to load dashboard.' }));
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const recentActivities = useMemo(() => {
    const patientActivities = state.patients.map((patient) => ({
      label: `${fullName(patient)} registered`,
      when: patient.createdAt,
      type: 'Patient',
    }));
    const vitalActivities = state.vitals.map((vital) => ({
      label: `Vitals captured for ${vital.patientId}`,
      when: vital.timestamp,
      type: 'Vitals',
    }));
    return [...patientActivities, ...vitalActivities]
      .filter((item) => item.when)
      .sort((a, b) => new Date(b.when) - new Date(a.when))
      .slice(0, 6);
  }, [state.patients, state.vitals]);

  if (state.loading) return <LoadingState label="Loading dashboard" />;
  if (state.error) return <ErrorState message={state.error} onRetry={loadDashboard} />;

  return (
    <Box>
      <PageHeader title="Dashboard" subtitle="Milestone 1 care operations overview" />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        <StatCard title="Total Patients" value={state.patients.length} icon={<MdPeople />} />
        <StatCard title="Today's Vitals" value={state.vitals.filter((vital) => isToday(vital.timestamp)).length} icon={<MdFavorite />} color="secondary.main" />
        <StatCard title="Health Twins" value={state.twins.length} icon={<MdHealthAndSafety />} color="success.main" />
        <StatCard title="Active Consents" value={state.consents.filter(consentIsActive).length} icon={<MdFolderShared />} color="secondary.light" />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.3fr 0.7fr' }, gap: 2 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Recent Activities</Typography>
            <Divider />
            <List>
              {recentActivities.length === 0 && <ListItem><ListItemText primary="No recent activities yet." /></ListItem>}
              {recentActivities.map((item, index) => (
                <ListItem key={`${item.label}-${index}`} divider>
                  <ListItemText primary={item.label} secondary={formatDateTime(item.when)} />
                  <Chip label={item.type} size="small" color={item.type === 'Vitals' ? 'secondary' : 'primary'} />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Quick Navigation</Typography>
            <Stack spacing={1.5}>
              <Button component={RouterLink} to="/patients/new" variant="contained" startIcon={<MdAdd />}>Create Patient</Button>
              <Button component={RouterLink} to="/patients" variant="outlined" startIcon={<MdPeople />}>Patient List</Button>
              <Button component={RouterLink} to="/vitals" variant="outlined" startIcon={<MdFavorite />}>Vitals Workspace</Button>
              <Button component={RouterLink} to="/fhir" variant="outlined" startIcon={<MdHealthAndSafety />}>FHIR Tools</Button>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}