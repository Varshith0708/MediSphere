import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert as MuiAlert,
  Divider,
} from '@mui/material';
import {
  MdAnalytics,
  MdArrowBack,
  MdOutlineSensors,
  MdPieChart,
  MdBarChart,
  MdPeople,
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { alertService } from '../services/alertService.js';
import { patientService } from '../services/patientService.js';
import { vitalsService } from '../services/vitalsService.js';

export default function PopulationMonitoringPage() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [patients, setPatients] = useState([]);
  const [vitalsMap, setVitalsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPopulationData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [summaryRes, alertsRes, patientsRes] = await Promise.allSettled([
        alertService.getSummary(),
        alertService.getAll(200),
        patientService.list(),
      ]);

      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value);
      if (alertsRes.status === 'fulfilled') setAlerts(alertsRes.value || []);

      let pList = [];
      if (patientsRes.status === 'fulfilled') {
        pList = patientsRes.value || [];
        setPatients(pList);
      }

      if (pList.length > 0) {
        const vitalsPromises = pList.map(p => vitalsService.latest(p.patientId || p.id).catch(() => null));
        const vitalsResults = await Promise.all(vitalsPromises);
        const map = {};
        pList.forEach((p, idx) => {
          if (vitalsResults[idx]) map[p.patientId || p.id] = vitalsResults[idx];
        });
        setVitalsMap(map);
      }
    } catch (err) {
      console.error('Error fetching population metrics:', err);
      setError('Failed to load population health metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPopulationData();
  }, []);

  // Compute severity data for Pie Chart
  const severityData = summary ? [
    { name: 'Critical', value: summary.criticalAlerts || 0, color: '#c62828' },
    { name: 'High', value: summary.highAlerts || 0, color: '#e65100' },
    { name: 'Medium', value: summary.mediumAlerts || 0, color: '#f57f17' },
    { name: 'Low', value: summary.lowAlerts || 0, color: '#2e7d32' },
  ].filter(d => d.value > 0) : [];

  // Compute conditions breakdown for Bar Chart
  const conditionCounts = {};
  alerts.forEach(a => {
    if (a.condition) {
      conditionCounts[a.condition] = (conditionCounts[a.condition] || 0) + 1;
    }
  });

  const conditionData = Object.keys(conditionCounts).map(cond => ({
    condition: cond,
    count: conditionCounts[cond],
  }));

  // Compute online vs offline wearables
  const isOnline = (ts) => ts && (new Date().getTime() - new Date(ts).getTime()) <= 60000;
  const onlineCount = Object.values(vitalsMap).filter(v => isOnline(v.timestamp)).length;
  const offlineCount = Math.max(0, patients.length - onlineCount);

  const wearableData = [
    { name: 'Online / Connected', value: onlineCount, color: '#2e7d32' },
    { name: 'Offline', value: offlineCount, color: '#9e9e9e' },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1600, margin: '0 auto' }}>
      {/* Top Bar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<MdArrowBack />}
            onClick={() => navigate('/monitoring')}
            size="small"
          >
            Back to Station
          </Button>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a237e' }}>
              Population Health Telemetry & Monitoring
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Aggregate clinical alert distributions, risk telemetry, and wearable device connectivity
            </Typography>
          </Box>
        </Box>
      </Box>

      {error && <MuiAlert severity="error" sx={{ mb: 3 }}>{error}</MuiAlert>}

      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #2e7d32', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>Total Population</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, color: '#2e7d32', mt: 1 }}>{patients.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #1976d2', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>Connected Wearables</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, color: '#1976d2', mt: 1 }}>{onlineCount}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #c62828', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>Critical Alerts</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, color: '#c62828', mt: 1 }}>{summary ? summary.criticalAlerts : 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, borderLeft: '5px solid #e65100', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
            <CardContent sx={{ py: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700 }}>Alerts Today</Typography>
              <Typography variant="h3" sx={{ fontWeight: 800, color: '#e65100', mt: 1 }}>{summary ? summary.alertsToday : 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Visualizations Section */}
      <Grid container spacing={3}>
        {/* Severity Distribution Pie Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', p: 3, height: 420 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <MdPieChart style={{ color: '#1976d2' }} /> Active Alerts by Clinical Severity
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {loading ? (
              <Box sx={{ display: 'grid', placeItems: 'center', height: 280 }}><CircularProgress /></Box>
            ) : severityData.length === 0 ? (
              <Box sx={{ display: 'grid', placeItems: 'center', height: 280 }}>
                <Typography color="text.secondary">No active alert distribution data available</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={severityData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Grid>

        {/* Conditions Breakdown Bar Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', p: 3, height: 420 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <MdBarChart style={{ color: '#e65100' }} /> Clinical Conditions Prevalence
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {loading ? (
              <Box sx={{ display: 'grid', placeItems: 'center', height: 280 }}><CircularProgress /></Box>
            ) : conditionData.length === 0 ? (
              <Box sx={{ display: 'grid', placeItems: 'center', height: 280 }}>
                <Typography color="text.secondary">No condition prevalence data recorded yet</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={conditionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="condition" style={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1976d2" name="Alert Count" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Grid>

        {/* Wearable Connectivity Pie Chart */}
        <Grid item xs={12} md={12}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <MdOutlineSensors style={{ color: '#2e7d32' }} /> Wearable Device Connectivity Ratio
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={wearableData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} label>
                  {wearableData.map((entry, index) => (
                    <Cell key={`wcell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
