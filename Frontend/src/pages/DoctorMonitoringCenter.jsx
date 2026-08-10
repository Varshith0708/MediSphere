import React, { useEffect, useState } from 'react';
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
  Badge,
  CircularProgress,
  Alert as MuiAlert,
  Tooltip,
  Tab,
  Tabs,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  MdMonitorHeart,
  MdWarning,
  MdCheckCircle,
  MdRefresh,
  MdOutlineSensors,
  MdNotificationsActive,
  MdHistory,
  MdAnalytics,
  MdArrowForward,
  MdClose,
  MdPerson,
  MdSchedule,
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { alertService } from '../services/alertService.js';
import { notificationService } from '../services/notificationService.js';
import { patientService } from '../services/patientService.js';
import { vitalsService } from '../services/vitalsService.js';

export default function DoctorMonitoringCenter() {
  const navigate = useNavigate();

  // Data states
  const [summary, setSummary] = useState(null);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [patients, setPatients] = useState([]);
  const [vitalsMap, setVitalsMap] = useState({});

  // UI & Loading states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Modal / Drawer state for Alert Details
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Action in-progress state
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchData = async () => {
    try {
      setError(null);
      const [summaryRes, activeAlertsRes, notificationsRes, unreadRes, patientsRes] = await Promise.allSettled([
        alertService.getSummary(),
        alertService.getActive(),
        notificationService.getAll(20),
        notificationService.getUnread(),
        patientService.list(),
      ]);

      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value);
      if (activeAlertsRes.status === 'fulfilled') setActiveAlerts(activeAlertsRes.value || []);
      if (notificationsRes.status === 'fulfilled') setNotifications(notificationsRes.value || []);
      if (unreadRes.status === 'fulfilled') setUnreadCount((unreadRes.value || []).length);

      let patientList = [];
      if (patientsRes.status === 'fulfilled') {
        patientList = patientsRes.value || [];
        setPatients(patientList);
      }

      // Fetch latest vitals for all patients
      if (patientList.length > 0) {
        const vitalsPromises = patientList.map(p =>
          vitalsService.latest(p.patientId || p.id).catch(() => null)
        );
        const vitalsResults = await Promise.all(vitalsPromises);
        const map = {};
        patientList.forEach((p, idx) => {
          if (vitalsResults[idx]) {
            map[p.patientId || p.id] = vitalsResults[idx];
          }
        });
        setVitalsMap(map);
      }

      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching monitoring telemetry:', err);
      setError('Failed to refresh live telemetry from backend services.');
    } finally {
      setLoading(false);
    }
  };

  const [globalMode, setGlobalMode] = useState('NORMAL');
  const [demoTriggering, setDemoTriggering] = useState(false);

  const handleGlobalDemoModeChange = async (mode) => {
    try {
      setGlobalMode(mode);
      setDemoTriggering(true);
      if (patients.length > 0) {
        await Promise.all(
          patients.map((p) => vitalsService.setSimulationMode(p.patientId || p.id, mode).catch(() => null))
        );
      }
      setTimeout(() => {
        fetchData();
        setDemoTriggering(false);
      }, 3500);
    } catch (err) {
      console.error('Failed to update simulation mode:', err);
      setDemoTriggering(false);
    }
  };

  useEffect(() => {
    fetchData();
    // 10-second automatic refresh timer
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Alert Actions
  const handleAcknowledge = async (alertId) => {
    try {
      setActionLoadingId(alertId);
      await alertService.acknowledge(alertId);
      fetchData();
      if (selectedAlert && selectedAlert.alertId === alertId) {
        setDetailsOpen(false);
      }
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleResolve = async (alertId) => {
    try {
      setActionLoadingId(alertId);
      await alertService.resolve(alertId);
      fetchData();
      if (selectedAlert && selectedAlert.alertId === alertId) {
        setDetailsOpen(false);
      }
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleEscalate = async (alertId) => {
    try {
      setActionLoadingId(alertId);
      await alertService.escalate(alertId);
      fetchData();
      if (selectedAlert && selectedAlert.alertId === alertId) {
        setDetailsOpen(false);
      }
    } catch (err) {
      console.error('Failed to escalate alert:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await notificationService.markRead(notificationId);
      fetchData();
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  // Helper color functions
  const getSeverityColor = (severity) => {
    switch ((severity || '').toUpperCase()) {
      case 'CRITICAL': return { bg: '#ffebee', color: '#c62828', border: '#ef5350' };
      case 'HIGH': return { bg: '#fff3e0', color: '#e65100', border: '#ffb74d' };
      case 'MEDIUM': return { bg: '#fffde7', color: '#f57f17', border: '#ffee58' };
      case 'LOW': return { bg: '#e8f5e9', color: '#2e7d32', border: '#81c784' };
      default: return { bg: '#f5f5f5', color: '#616161', border: '#e0e0e0' };
    }
  };

  const getStatusColor = (status) => {
    switch ((status || '').toUpperCase()) {
      case 'NEW': return 'error';
      case 'SENT': return 'warning';
      case 'DELIVERED': return 'info';
      case 'ACKNOWLEDGED': return 'secondary';
      case 'CLOSED': return 'success';
      case 'ESCALATED': return 'error';
      default: return 'default';
    }
  };

  const isWearableOnline = (timestampStr) => {
    if (!timestampStr) return false;
    const time = new Date(timestampStr).getTime();
    const now = new Date().getTime();
    return (now - time) <= 60000; // Fresh within last 60 seconds
  };

  // Calculate live KPI statistics
  const onlineCount = Object.values(vitalsMap).filter(v => isWearableOnline(v.timestamp)).length;

  return (
    <Box sx={{ p: 3, maxWidth: 1600, margin: '0 auto' }}>
      {/* Top Header & Workstation Bar */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <MdMonitorHeart style={{ fontSize: 32, color: '#1976d2' }} />
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a237e' }}>
              Clinical Monitoring Center
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Real-time patient vitals, alerts and wearable telemetry workstation
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: { xs: 2, md: 0 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#f0f7ff', p: 1, borderRadius: 2, border: '1px solid #bbdefb' }}>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#1565c0' }}>
              Demo Alert Mode:
            </Typography>
            <TextField
              select
              size="small"
              value={globalMode}
              disabled={demoTriggering}
              onChange={(e) => handleGlobalDemoModeChange(e.target.value)}
              sx={{ minWidth: 140, bg: 'white', '& .MuiSelect-select': { py: 0.5, fontSize: 13, fontWeight: 700 } }}
            >
              <MenuItem value="NORMAL">NORMAL (Healthy)</MenuItem>
              <MenuItem value="CARDIAC">CARDIAC (AFib HR&gt;140)</MenuItem>
              <MenuItem value="HYPOXEMIA">HYPOXEMIA (SpO2&lt;90)</MenuItem>
              <MenuItem value="HYPERTENSION">HYPERTENSION (BP&gt;180)</MenuItem>
              <MenuItem value="DIABETES">DIABETES (Glucose&gt;200)</MenuItem>
              <MenuItem value="FEVER">FEVER (Temp&gt;39°C)</MenuItem>
              <MenuItem value="EMERGENCY">EMERGENCY (Critical All)</MenuItem>
            </TextField>
            {demoTriggering && <CircularProgress size={16} />}
          </Box>

          <Chip
            icon={<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#2e7d32', ml: 1, animation: 'pulse 1.5s infinite' }} />}
            label="● LIVE MONITORING"
            color="success"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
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

          <Button
            variant="contained"
            color="primary"
            startIcon={<MdHistory />}
            onClick={() => navigate('/monitoring/alerts')}
            size="small"
          >
            Alert History
          </Button>

          <Button
            variant="contained"
            color="secondary"
            startIcon={<MdAnalytics />}
            onClick={() => navigate('/monitoring/population')}
            size="small"
          >
            Population Stats
          </Button>
        </Box>
      </Box>

      {error && (
        <MuiAlert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </MuiAlert>
      )}

      {/* KPI Cards Section */}
      <Grid container spacing= {2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #2e7d32', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Online Patients
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#2e7d32' }}>
                  {onlineCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  / {patients.length} Registered
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #1976d2', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Total Alerts Today
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#1976d2' }}>
                  {summary ? summary.alertsToday : 0}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Cumulative
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #c62828', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Critical Alerts
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#c62828' }}>
                  {summary ? summary.criticalAlerts : 0}
                </Typography>
                <Chip label="Requires Action" size="small" color="error" sx={{ height: 20, fontSize: 10 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #e65100', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Active Alerts
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#e65100' }}>
                  {activeAlerts.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Pending/Ack
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #0288d1', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>
                Unread Notifications
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mt: 1 }}>
                <Typography variant="h3" sx={{ fontWeight: 800, color: '#0288d1' }}>
                  {unreadCount}
                </Typography>
                <MdNotificationsActive style={{ fontSize: 24, color: '#0288d1' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Monitoring Section: Live Patient Table */}
      <Card sx={{ mb: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <MdOutlineSensors style={{ fontSize: 24, color: '#1976d2' }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Live Telemetry & Patient Workstation
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Broadcasting via Kafka vitals-stream (30-second continuous updates)
          </Typography>
        </Box>

        <TableContainer component={Paper} elevation={0}>
          <Table sx={{ minWidth: 900 }}>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Patient ID</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Heart Rate</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Blood Pressure</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>SpO₂</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Temp</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Glucose</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Mode</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Wearable</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Last Sync</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && patients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={30} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Loading patient telemetry...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : patients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">No registered patients found.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                patients.map((patient) => {
                  const pId = patient.patientId || patient.id;
                  const vitals = vitalsMap[pId] || {};
                  const isOnline = isWearableOnline(vitals.timestamp);

                  // Highlight abnormal vitals
                  const isHighHR = vitals.heartRate > 120;
                  const isLowSpo2 = vitals.oxygenLevel < 90;

                  return (
                    <TableRow key={pId} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 600 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <MdPerson style={{ color: '#1976d2' }} />
                          {patient.fullName || patient.name || `Patient ${pId}`}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip label={pId} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        {vitals.heartRate ? (
                          <Chip
                            label={`${vitals.heartRate} bpm`}
                            size="small"
                            color={isHighHR ? 'error' : 'default'}
                            variant={isHighHR ? 'filled' : 'outlined'}
                            sx={{ fontWeight: isHighHR ? 700 : 400 }}
                          />
                        ) : '—'}
                      </TableCell>
                      <TableCell>{vitals.bloodPressure || '—'}</TableCell>
                      <TableCell>
                        {vitals.oxygenLevel ? (
                          <Chip
                            label={`${vitals.oxygenLevel}%`}
                            size="small"
                            color={isLowSpo2 ? 'error' : 'default'}
                            variant={isLowSpo2 ? 'filled' : 'outlined'}
                            sx={{ fontWeight: isLowSpo2 ? 700 : 400 }}
                          />
                        ) : '—'}
                      </TableCell>
                      <TableCell>{vitals.temperature ? `${vitals.temperature}°C` : '—'}</TableCell>
                      <TableCell>{vitals.glucose ? `${vitals.glucose} mg/dL` : '—'}</TableCell>
                      <TableCell>
                        <Chip
                          label={vitals.simulationMode || 'NORMAL'}
                          size="small"
                          color={vitals.simulationMode === 'EMERGENCY' ? 'error' : vitals.simulationMode === 'NORMAL' ? 'success' : 'warning'}
                          sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={isOnline ? 'ONLINE' : 'OFFLINE'}
                          size="small"
                          color={isOnline ? 'success' : 'default'}
                          variant="outlined"
                          sx={{ height: 20, fontSize: 10, fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell variant="body2" sx={{ fontSize: 12, color: 'text.secondary' }}>
                        {vitals.timestamp ? new Date(vitals.timestamp).toLocaleTimeString() : 'No sync'}
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="contained"
                          disableElevation
                          onClick={() => navigate(`/patients/${pId}`)}
                          endIcon={<MdArrowForward />}
                        >
                          Patient 360
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Grid Split: Active Alerts vs Recent Notifications */}
      <Grid container spacing={3}>
        {/* Active Clinical Alerts Panel */}
        <Grid item xs={12} lg={7}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MdWarning style={{ fontSize: 24, color: '#e65100' }} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Active Clinical Alarms
                </Typography>
              </Box>
              <Chip label={`${activeAlerts.length} Active`} color="error" size="small" sx={{ fontWeight: 700 }} />
            </Box>

            <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 420 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Patient</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Condition</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activeAlerts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 5 }}>
                        <MdCheckCircle style={{ fontSize: 40, color: '#2e7d32', opacity: 0.8 }} />
                        <Typography color="text.secondary" sx={{ mt: 1, fontWeight: 500 }}>
                          No active clinical alerts
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    activeAlerts.map((alert) => {
                      const sevStyle = getSeverityColor(alert.severity);
                      return (
                        <TableRow key={alert.alertId} hover>
                          <TableCell>
                            <Chip
                              label={alert.severity}
                              size="small"
                              sx={{
                                bgcolor: sevStyle.bg,
                                color: sevStyle.color,
                                border: `1px solid ${sevStyle.border}`,
                                fontWeight: 800,
                                fontSize: 11,
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{alert.patientId}</TableCell>
                          <TableCell>
                            <Tooltip title={alert.message || ''}>
                              <Typography variant="body2" sx={{ fontWeight: 600, color: '#1a237e' }}>
                                {alert.condition}
                              </Typography>
                            </Tooltip>
                          </TableCell>
                          <TableCell>
                            <Chip label={alert.status} size="small" color={getStatusColor(alert.status)} variant="outlined" />
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: 'text.secondary' }}>
                            {alert.detectedAt ? new Date(alert.detectedAt).toLocaleTimeString() : ''}
                          </TableCell>
                          <TableCell align="right">
                            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                              <Button
                                size="small"
                                variant="outlined"
                                color="info"
                                onClick={() => {
                                  setSelectedAlert(alert);
                                  setDetailsOpen(true);
                                }}
                              >
                                Details
                              </Button>

                              {alert.status !== 'ACKNOWLEDGED' && alert.status !== 'CLOSED' && (
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="warning"
                                  disabled={actionLoadingId === alert.alertId}
                                  onClick={() => handleAcknowledge(alert.alertId)}
                                >
                                  Ack
                                </Button>
                              )}

                              {alert.status !== 'CLOSED' && (
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="success"
                                  disabled={actionLoadingId === alert.alertId}
                                  onClick={() => handleResolve(alert.alertId)}
                                >
                                  Resolve
                                </Button>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        {/* Recent & Unread Notifications Panel */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', height: '100%' }}>
            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MdNotificationsActive style={{ fontSize: 24, color: '#0288d1' }} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Recent Notifications & Audit Trail
                </Typography>
              </Box>
              {unreadCount > 0 && (
                <Chip label={`${unreadCount} Unread`} color="error" size="small" sx={{ fontWeight: 700 }} />
              )}
            </Box>

            <TableContainer component={Paper} elevation={0} sx={{ maxHeight: 420 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Recipient Role</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Condition</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Channel</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Time</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {notifications.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                        <Typography color="text.secondary">No recent notifications</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    notifications.map((notif) => (
                      <TableRow
                        key={notif.notificationId}
                        hover
                        sx={{
                          cursor: notif.status !== 'READ' ? 'pointer' : 'default',
                          bgcolor: notif.status !== 'READ' ? '#f0f7ff' : 'transparent',
                        }}
                        onClick={() => notif.status !== 'READ' && handleMarkNotificationRead(notif.notificationId)}
                      >
                        <TableCell>
                          <Chip label={notif.recipientRole} size="small" color="primary" variant="outlined" sx={{ fontSize: 10 }} />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{notif.condition}</TableCell>
                        <TableCell>
                          <Chip label={notif.channel || 'IN_APP'} size="small" variant="outlined" sx={{ height: 18, fontSize: 9 }} />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={notif.status}
                            size="small"
                            color={notif.status === 'DELIVERED' ? 'success' : notif.status === 'READ' ? 'default' : 'warning'}
                            sx={{ height: 18, fontSize: 9 }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: 11, color: 'text.secondary' }}>
                          {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString() : ''}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>

      {/* Alert Details Dialog Modal */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        {selectedAlert && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Chip
                  label={selectedAlert.severity}
                  sx={{
                    bgcolor: getSeverityColor(selectedAlert.severity).bg,
                    color: getSeverityColor(selectedAlert.severity).color,
                    fontWeight: 800,
                  }}
                />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Alert Details: {selectedAlert.condition}
                </Typography>
              </Box>
              <IconButton onClick={() => setDetailsOpen(false)} size="small">
                <MdClose />
              </IconButton>
            </DialogTitle>
            <Divider />
            <DialogContent>
              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Alert ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedAlert.alertId}</Typography>
                </Grid>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Patient ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedAlert.patientId}</Typography>
                </Grid>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip label={selectedAlert.status} color={getStatusColor(selectedAlert.status)} size="small" />
                  </Box>
                </Grid>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Source</Typography>
                  <Typography variant="body2">{selectedAlert.source}</Typography>
                </Grid>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Confidence</Typography>
                  <Typography variant="body2">{selectedAlert.confidence}%</Typography>
                </Grid>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Detected At</Typography>
                  <Typography variant="body2">
                    {selectedAlert.detectedAt ? new Date(selectedAlert.detectedAt).toLocaleString() : 'N/A'}
                  </Typography>
                </Grid>
              </Grid>

              <MuiAlert severity="warning" icon={<MdWarning />} sx={{ mb: 3 }}>
                <strong>Clinical Message:</strong> {selectedAlert.message}
              </MuiAlert>

              {/* Vital Snapshot Table */}
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Telemetry Vital Snapshot (at detection time)
              </Typography>
              {selectedAlert.vitalSnapshot ? (
                <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: '#f8fafc' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Heart Rate</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Blood Pressure</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>SpO₂</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Temp</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Glucose</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Simulation Mode</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>{selectedAlert.vitalSnapshot.heartRate ? `${selectedAlert.vitalSnapshot.heartRate} bpm` : '—'}</TableCell>
                        <TableCell>{selectedAlert.vitalSnapshot.bloodPressure || '—'}</TableCell>
                        <TableCell>{selectedAlert.vitalSnapshot.spo2 ? `${selectedAlert.vitalSnapshot.spo2}%` : '—'}</TableCell>
                        <TableCell>{selectedAlert.vitalSnapshot.temperature ? `${selectedAlert.vitalSnapshot.temperature}°C` : '—'}</TableCell>
                        <TableCell>{selectedAlert.vitalSnapshot.glucose ? `${selectedAlert.vitalSnapshot.glucose} mg/dL` : '—'}</TableCell>
                        <TableCell>{selectedAlert.vitalSnapshot.simulationMode || 'NORMAL'}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>No vital snapshot attached.</Typography>
              )}

              {/* Audit Trail Section */}
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Clinician Response & Audit Trail
              </Typography>
              <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">Acknowledged By</Typography>
                    <Typography variant="body2">
                      {selectedAlert.acknowledgedBy ? `${selectedAlert.acknowledgedBy} (${new Date(selectedAlert.acknowledgedAt).toLocaleTimeString()})` : 'Not Acknowledged'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">Resolved By</Typography>
                    <Typography variant="body2">
                      {selectedAlert.resolvedBy ? `${selectedAlert.resolvedBy} (${new Date(selectedAlert.resolvedAt).toLocaleTimeString()})` : 'Not Resolved'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">Escalated By</Typography>
                    <Typography variant="body2">
                      {selectedAlert.escalatedBy ? `${selectedAlert.escalatedBy} (${new Date(selectedAlert.escalatedAt).toLocaleTimeString()})` : 'Not Escalated'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </DialogContent>
            <Divider />
            <DialogActions sx={{ p: 2, gap: 1 }}>
              {selectedAlert.status !== 'ACKNOWLEDGED' && selectedAlert.status !== 'CLOSED' && (
                <Button
                  variant="contained"
                  color="warning"
                  onClick={() => handleAcknowledge(selectedAlert.alertId)}
                >
                  Acknowledge Alert
                </Button>
              )}
              {selectedAlert.status !== 'CLOSED' && (
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => handleEscalate(selectedAlert.alertId)}
                >
                  Escalate
                </Button>
              )}
              {selectedAlert.status !== 'CLOSED' && (
                <Button
                  variant="contained"
                  color="success"
                  onClick={() => handleResolve(selectedAlert.alertId)}
                >
                  Resolve Alert
                </Button>
              )}
              <Button onClick={() => setDetailsOpen(false)} color="inherit">
                Close
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
