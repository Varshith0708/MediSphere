import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  CircularProgress,
  Alert as MuiAlert,
  Tooltip,
  TextField,
  MenuItem,
  Stack,
  InputAdornment,
} from '@mui/material';
import {
  MdNotificationsActive,
  MdWarning,
  MdCheckCircle,
  MdRefresh,
  MdSearch,
  MdClose,
  MdPerson,
  MdSchedule,
  MdInfo,
  MdOutlineSensors,
  MdArrowForward,
  MdFlashOn,
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { alertService } from '../services/alertService.js';
import { patientService } from '../services/patientService.js';
import { vitalsService } from '../services/vitalsService.js';

export default function AlertsPage() {
  const navigate = useNavigate();

  // Telemetry States
  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Filter States
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Demo Control States
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [demoMode, setDemoMode] = useState('CARDIAC');
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoMessage, setDemoMessage] = useState('');

  // Detail Modal States
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const isMountedRef = useRef(true);

  // Load all telemetry from backend
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryRes, alertsRes, patientsRes] = await Promise.allSettled([
        alertService.getSummary(),
        alertService.getAll(100),
        patientService.list(),
      ]);

      if (!isMountedRef.current) return;

      if (summaryRes.status === 'fulfilled') {
        setSummary(summaryRes.value);
      }
      if (alertsRes.status === 'fulfilled') {
        setAlerts(alertsRes.value || []);
      }
      if (patientsRes.status === 'fulfilled') {
        const pList = patientsRes.value || [];
        setPatients(pList);
        if (pList.length > 0 && !selectedPatientId) {
          setSelectedPatientId(pList[0].patientId || pList[0].id);
        }
      }

      setLastUpdated(new Date());
    } catch (err) {
      console.error('[AlertsPage] Telemetry fetch error:', err);
      if (isMountedRef.current) {
        setError('Failed to refresh alert telemetry from backend services.');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [selectedPatientId]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchData();

    // 10-second background polling timer
    const timer = setInterval(() => {
      fetchData();
    }, 10000);

    return () => {
      isMountedRef.current = false;
      clearInterval(timer);
    };
  }, [fetchData]);

  // Handle Demo Mode Trigger
  const handleTriggerDemo = async () => {
    if (!selectedPatientId) {
      setDemoMessage('Please select a patient for the demo mode.');
      return;
    }
    setDemoLoading(true);
    setDemoMessage('');
    try {
      // Endpoint format: POST /api/vitals/simulation/mode/{patientId} with { mode }
      await vitalsService.setSimulationMode(selectedPatientId, demoMode);
      setDemoMessage(`Simulation mode '${demoMode}' sent for patient ${selectedPatientId}. Alert pipeline triggered...`);
      setTimeout(() => {
        if (isMountedRef.current) {
          fetchData();
          setDemoLoading(false);
        }
      }, 4000);
    } catch (err) {
      console.error('Failed to set demo simulation mode:', err);
      if (isMountedRef.current) {
        setDemoMessage('Failed to activate simulation mode.');
        setDemoLoading(false);
      }
    }
  };

  // Alert Lifecycle Actions
  const handleAcknowledge = async (alertId) => {
    try {
      setActionLoadingId(alertId);
      await alertService.acknowledge(alertId);
      await fetchData();
      if (selectedAlert && selectedAlert.alertId === alertId) {
        setDetailsOpen(false);
      }
    } catch (err) {
      console.error('Acknowledge failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResolve = async (alertId) => {
    try {
      setActionLoadingId(alertId);
      await alertService.resolve(alertId);
      await fetchData();
      if (selectedAlert && selectedAlert.alertId === alertId) {
        setDetailsOpen(false);
      }
    } catch (err) {
      console.error('Resolve failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleEscalate = async (alertId) => {
    try {
      setActionLoadingId(alertId);
      await alertService.escalate(alertId);
      await fetchData();
      if (selectedAlert && selectedAlert.alertId === alertId) {
        setDetailsOpen(false);
      }
    } catch (err) {
      console.error('Escalate failed:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const getSeverityBadge = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
        return <Chip label="CRITICAL" color="error" size="small" sx={{ fontWeight: 800, bgcolor: '#d32f2f', color: '#fff' }} />;
      case 'HIGH':
        return <Chip label="HIGH" size="small" sx={{ fontWeight: 800, bgcolor: '#ef6c00', color: '#fff' }} />;
      case 'MEDIUM':
        return <Chip label="MEDIUM" size="small" sx={{ fontWeight: 800, bgcolor: '#fbc02d', color: '#000' }} />;
      case 'LOW':
        return <Chip label="LOW" size="small" sx={{ fontWeight: 800, bgcolor: '#0288d1', color: '#fff' }} />;
      default:
        return <Chip label={severity || 'INFO'} size="small" variant="outlined" />;
    }
  };

  const getStatusChip = (status) => {
    const s = status?.toUpperCase();
    if (s === 'NEW') return <Chip label="NEW" color="error" variant="outlined" size="small" sx={{ fontWeight: 700 }} />;
    if (s === 'ACKNOWLEDGED') return <Chip label="ACKNOWLEDGED" color="warning" size="small" sx={{ fontWeight: 700 }} />;
    if (s === 'CLOSED' || s === 'RESOLVED') return <Chip label="RESOLVED" color="success" size="small" sx={{ fontWeight: 700 }} />;
    if (s === 'ESCALATED') return <Chip label="ESCALATED" color="secondary" size="small" sx={{ fontWeight: 700 }} />;
    return <Chip label={status} size="small" variant="outlined" />;
  };

  // Filtered Alert List
  const filteredAlerts = alerts.filter((item) => {
    if (severityFilter !== 'ALL' && item.severity?.toUpperCase() !== severityFilter) return false;
    if (statusFilter !== 'ALL' && item.status?.toUpperCase() !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchPatient = (item.patientId || '').toLowerCase().includes(q) || (item.patientName || '').toLowerCase().includes(q);
      const matchCond = (item.condition || '').toLowerCase().includes(q) || (item.message || '').toLowerCase().includes(q);
      if (!matchPatient && !matchCond) return false;
    }
    return true;
  });

  return (
    <Box sx={{ p: 3, maxWidth: 1600, margin: '0 auto' }}>
      {/* Top Header */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <MdNotificationsActive style={{ fontSize: 32, color: '#d32f2f' }} />
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#1a237e' }}>
              Clinical Alerts Workstation
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Real-time patient alerts and critical clinical events pipeline
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: { xs: 2, md: 0 } }}>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <MdSchedule /> Updated: {lastUpdated.toLocaleTimeString()}
          </Typography>
          <Button
            variant="outlined"
            startIcon={loading ? <CircularProgress size={16} /> : <MdRefresh />}
            onClick={fetchData}
            disabled={loading}
            size="small"
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {/* Demo / Simulation Mode Bar */}
      <Card sx={{ mb: 3, bgcolor: '#f0f7ff', border: '1px solid #bbdefb', borderRadius: 2 }}>
        <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Stack direction={{ xs: 'column', md: 'row' }} alignItems="center" justifyContent="space-between" spacing={2}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <MdFlashOn style={{ fontSize: 22, color: '#1565c0' }} />
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1565c0' }}>
                  Controlled Demo / Simulation Mode
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Flow synthetic vitals through real backend Kafka pipeline (vitals-stream → ClinicalRuleEngine → alerts-stream)
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" alignItems="center" spacing={1.5}>
              <TextField
                select
                size="small"
                label="Target Patient"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                sx={{ minWidth: 180, bg: 'white' }}
              >
                {patients.map((p) => {
                  const pId = p.patientId || p.id;
                  const name = p.fullName || `${p.firstName || ''} ${p.lastName || ''}`.trim() || pId;
                  return (
                    <MenuItem key={pId} value={pId}>
                      {name} ({pId})
                    </MenuItem>
                  );
                })}
              </TextField>

              <TextField
                select
                size="small"
                label="Demo Mode"
                value={demoMode}
                onChange={(e) => setDemoMode(e.target.value)}
                sx={{ minWidth: 170, bg: 'white' }}
              >
                <MenuItem value="NORMAL">NORMAL (Healthy)</MenuItem>
                <MenuItem value="CARDIAC">CARDIAC (AFib HR&gt;140)</MenuItem>
                <MenuItem value="HYPOXEMIA">HYPOXEMIA (SpO2&lt;90)</MenuItem>
                <MenuItem value="HYPERTENSION">HYPERTENSION (BP&gt;180)</MenuItem>
                <MenuItem value="DIABETES">DIABETES (Glucose&gt;200)</MenuItem>
                <MenuItem value="FEVER">FEVER (Temp&gt;39°C)</MenuItem>
                <MenuItem value="EMERGENCY">EMERGENCY (Critical All)</MenuItem>
              </TextField>

              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleTriggerDemo}
                disabled={demoLoading || !selectedPatientId}
                startIcon={demoLoading ? <CircularProgress size={16} color="inherit" /> : <MdFlashOn />}
                sx={{ fontWeight: 700 }}
              >
                Trigger Demo Mode
              </Button>
            </Stack>
          </Stack>
          {demoMessage && (
            <Typography variant="caption" sx={{ mt: 1, display: 'block', color: '#1565c0', fontWeight: 600 }}>
              {demoMessage}
            </Typography>
          )}
        </CardContent>
      </Card>

      {error && (
        <MuiAlert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </MuiAlert>
      )}

      {/* KPI Cards based on actual GET /api/alerts/dashboard/summary JSON fields */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #d32f2f', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Critical Alerts
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#d32f2f' }}>
                  {summary?.criticalAlerts || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">Immediate Action</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #ef6c00', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                High Alerts
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#ef6c00' }}>
                  {summary?.highAlerts || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">High Priority</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #1976d2', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Active Alarms
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#1976d2' }}>
                  {summary?.activeAlerts || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">Unresolved</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #ab47bc', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                New Alerts
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#ab47bc' }}>
                  {summary?.newAlerts || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">Unacknowledged</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #388e3c', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Resolved Alerts
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#388e3c' }}>
                  {summary?.resolvedAlerts || 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">Closed</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filter Bar */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by Patient ID or Condition..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <MdSearch />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={6} sm={4} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Severities</MenuItem>
              <MenuItem value="CRITICAL">Critical</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
              <MenuItem value="MEDIUM">Medium</MenuItem>
              <MenuItem value="LOW">Low</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={6} sm={4} md={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Statuses</MenuItem>
              <MenuItem value="NEW">New</MenuItem>
              <MenuItem value="ACKNOWLEDGED">Acknowledged</MenuItem>
              <MenuItem value="RESOLVED">Resolved / Closed</MenuItem>
              <MenuItem value="ESCALATED">Escalated</MenuItem>
            </TextField>
          </Grid>

          <Grid item xs={12} sm={12} md={2} sx={{ textAlign: 'right' }}>
            <Typography variant="body2" color="text.secondary">
              Showing <strong>{filteredAlerts.length}</strong> alerts
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Main Alerts Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#f5f5f5' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Patient ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Condition</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Alert Message</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Detected Time</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredAlerts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <MdCheckCircle style={{ fontSize: 40, color: '#388e3c', marginBottom: 8 }} />
                  <Typography variant="h6" color="text.secondary">
                    No matching clinical alerts found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Select a simulation mode above (e.g. CARDIAC) to trigger the live alert engine.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredAlerts.map((alert) => {
                const aId = alert.alertId || alert.id;
                return (
                  <TableRow key={aId} hover>
                    <TableCell>{getSeverityBadge(alert.severity)}</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() => navigate(`/patients/${alert.patientId}`)}
                        sx={{ fontWeight: 700, textTransform: 'none' }}
                      >
                        {alert.patientId}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#1a237e' }}>
                        {alert.condition || 'CLINICAL_ABNORMALITY'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 380 }} noWrap title={alert.message}>
                        {alert.message}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {alert.detectedAt ? new Date(alert.detectedAt).toLocaleString() : 'Just now'}
                      </Typography>
                    </TableCell>
                    <TableCell>{getStatusChip(alert.status)}</TableCell>
                    <TableCell align="center">
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setSelectedAlert(alert);
                            setDetailsOpen(true);
                          }}
                        >
                          View
                        </Button>

                        {alert.status === 'NEW' && (
                          <Button
                            size="small"
                            variant="contained"
                            color="warning"
                            disabled={actionLoadingId === aId}
                            onClick={() => handleAcknowledge(aId)}
                          >
                            Ack
                          </Button>
                        )}

                        {(alert.status === 'NEW' || alert.status === 'ACKNOWLEDGED') && (
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            disabled={actionLoadingId === aId}
                            onClick={() => handleResolve(aId)}
                          >
                            Resolve
                          </Button>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Alert Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        {selectedAlert && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f8f9fa' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MdWarning style={{ color: '#d32f2f', fontSize: 26 }} />
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Clinical Alert Details ({selectedAlert.alertId || selectedAlert.id})
                </Typography>
              </Box>
              <IconButton onClick={() => setDetailsOpen(false)} size="small">
                <MdClose />
              </IconButton>
            </DialogTitle>

            <DialogContent dividers sx={{ py: 3 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                      Patient & Alert Metadata
                    </Typography>
                    <Stack spacing={1}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" color="text.secondary">Patient ID:</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedAlert.patientId}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" color="text.secondary">Severity:</Typography>
                        {getSeverityBadge(selectedAlert.severity)}
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" color="text.secondary">Condition:</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#1a237e' }}>{selectedAlert.condition}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" color="text.secondary">Status:</Typography>
                        {getStatusChip(selectedAlert.status)}
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" color="text.secondary">Detected At:</Typography>
                        <Typography variant="body2">{selectedAlert.detectedAt ? new Date(selectedAlert.detectedAt).toLocaleString() : 'N/A'}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" color="text.secondary">Source:</Typography>
                        <Chip label={selectedAlert.source || 'CLINICAL_RULE_ENGINE'} size="small" variant="outlined" />
                      </Box>
                    </Stack>
                  </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#fafafa' }}>
                    <Typography variant="subtitle2" color="primary" sx={{ fontWeight: 700, mb: 1 }}>
                      Vital Snapshot at Alert Time
                    </Typography>
                    {selectedAlert.vitalSnapshot ? (
                      <Stack spacing={1}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Heart Rate:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedAlert.vitalSnapshot.heartRate} bpm</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Blood Pressure:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedAlert.vitalSnapshot.bloodPressure}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">SpO2 / Oxygen:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedAlert.vitalSnapshot.oxygenLevel}%</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Temperature:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedAlert.vitalSnapshot.temperature} °F</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Glucose:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedAlert.vitalSnapshot.glucose} mg/dL</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" color="text.secondary">Respiration:</Typography>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedAlert.vitalSnapshot.respiration} /min</Typography>
                        </Box>
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.secondary">Vital snapshot unavailable</Typography>
                    )}
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ p: 2, bgcolor: '#fff8e1', borderRadius: 2, border: '1px solid #ffe082' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#b71c1c', mb: 0.5 }}>
                      Why This Alert Was Generated
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#424242' }}>
                      {selectedAlert.message}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
              <Button onClick={() => navigate(`/patients/${selectedAlert.patientId}`)} startIcon={<MdPerson />}>
                View Patient 360
              </Button>

              <Stack direction="row" spacing={1.5}>
                {selectedAlert.status === 'NEW' && (
                  <Button
                    variant="contained"
                    color="warning"
                    disabled={actionLoadingId === (selectedAlert.alertId || selectedAlert.id)}
                    onClick={() => handleAcknowledge(selectedAlert.alertId || selectedAlert.id)}
                  >
                    Acknowledge
                  </Button>
                )}

                {(selectedAlert.status === 'NEW' || selectedAlert.status === 'ACKNOWLEDGED') && (
                  <Button
                    variant="contained"
                    color="success"
                    disabled={actionLoadingId === (selectedAlert.alertId || selectedAlert.id)}
                    onClick={() => handleResolve(selectedAlert.alertId || selectedAlert.id)}
                  >
                    Resolve Alert
                  </Button>
                )}

                {selectedAlert.status !== 'CLOSED' && (
                  <Button
                    variant="outlined"
                    color="secondary"
                    disabled={actionLoadingId === (selectedAlert.alertId || selectedAlert.id)}
                    onClick={() => handleEscalate(selectedAlert.alertId || selectedAlert.id)}
                  >
                    Escalate
                  </Button>
                )}
              </Stack>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
