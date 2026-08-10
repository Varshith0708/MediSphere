import { useEffect, useState, useMemo, memo } from 'react';
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  FormControl,
  Select,
  MenuItem,
  Tooltip,
} from '@mui/material';
import {
  MdEdit,
  MdFavorite,
  MdNotificationsActive,
  MdWatch,
  MdTrendingUp,
  MdScience,
  MdTimeline,
  MdMedication,
  MdFolder,
  MdPerson,
  MdHealthAndSafety,
  MdCalendarToday,
  MdLocalHospital,
} from 'react-icons/md';
import { useParams, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { alertService } from '../services/alertService.js';
import { patientService } from '../services/patientService.js';
import { vitalsService } from '../services/vitalsService.js';
import { healthTwinService } from '../services/healthTwinService.js';
import { predictionService } from '../services/predictionService.js';
import { explainabilityService } from '../services/explainabilityService.js';
import {
  calculateAge,
  formatDateTime,
  fullName,
  normalizeError,
} from '../utils/formatters.js';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import apiClient from '../api/apiClient.js';
import realisticBodyImg from '../assets/realistic_health_twin_body.jpg';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

// Memoized Digital Health Twin Anatomy Overlay Component
const DigitalHealthTwinAnatomy = memo(function DigitalHealthTwinAnatomy({
  cvdRisk,
  diabetesRisk,
  healthScore,
  latestPrediction,
  wsConnected,
  simulationMode
}) {
  const getPancreasColor = (risk) => {
    if (risk < 30) return '#4caf50'; // Green
    if (risk < 60) return '#fbc02d'; // Yellow
    if (risk < 80) return '#ff9800'; // Orange
    return '#d32f2f'; // Red
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#388e3c';
    if (score >= 60) return '#fbc02d';
    return '#d32f2f';
  };

  const heartGlowRadius = 4 + (cvdRisk / 8);
  const heartGlowColor = cvdRisk > 60 ? '#d32f2f' : cvdRisk > 30 ? '#ff9800' : '#e57373';
  const heartBeatSpeed = cvdRisk > 75 ? '0.6s' : cvdRisk > 45 ? '0.9s' : '1.4s';

  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <Typography variant="h6" fontWeight={800} gutterBottom sx={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 1 }}>
        <MdHealthAndSafety color="#2e7d32" /> Health Twin Status
      </Typography>
      <Divider sx={{ mb: 2, width: '100%' }} />

      {/* Live Monitoring Pulse Status Indicator */}
      <Stack direction="row" spacing={1} sx={{ alignSelf: 'flex-start', alignItems: 'center', mb: 2 }}>
        {wsConnected ? (
          <>
            <Box
              sx={{
                width: 8,
                height: 8,
                bgcolor: 'success.main',
                borderRadius: '50%',
                animation: 'pulse-green 1.5s infinite ease-in-out',
              }}
            />
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'success.main' }}>
              Live Monitoring
            </Typography>
          </>
        ) : (
          <>
            <Box
              sx={{
                width: 8,
                height: 8,
                bgcolor: 'warning.main',
                borderRadius: '50%',
                animation: 'pulse-green 1.5s infinite ease-in-out',
              }}
            />
            <Typography variant="caption" sx={{ fontWeight: 800, color: 'warning.main' }}>
              Waiting for Prediction...
            </Typography>
          </>
        )}
      </Stack>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, py: 1, width: '100%' }}>
        {/* SVG Overlay directly over PNG body (PNG is static, overlays animate) */}
        <Box sx={{ position: 'relative', width: 170, height: 320 }}>
          <img
            src={realisticBodyImg}
            alt="Digital Health Twin Anatomy"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', opacity: 0.95 }}
          />

          {/* SVG Overlay layer */}
          <svg
            viewBox="0 0 200 300"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'auto',
            }}
          >
            {/* Heart Path centered at (95, 95) */}
            <Tooltip
              title={
                <Box sx={{ p: 1 }}>
                  <Typography variant="subtitle2" fontWeight={800}>Heart Disease Risk</Typography>
                  <Typography variant="body2">CVD Risk: {cvdRisk.toFixed(1)}%</Typography>
                  <Typography variant="body2">Confidence: {latestPrediction?.cvdConfidence || 'High'}</Typography>
                  <Typography variant="body2" sx={{ fontSize: 9 }}>
                    Prediction: {latestPrediction?.cvdPrediction === 1 ? 'High Risk' : 'Normal'}
                  </Typography>
                </Box>
              }
              arrow
            >
              <g style={{ cursor: 'pointer' }}>
                <path
                  d="M 95,88 C 91,88 88,91 88,95 C 88,100 95,106 95,106 C 95,106 102,100 102,95 C 102,91 99,88 95,88 Z"
                  style={{
                    animation: `heartbeat ${heartBeatSpeed} infinite`,
                    transformOrigin: '95px 95px',
                    fill: heartGlowColor,
                    filter: `drop-shadow(0px 0px ${heartGlowRadius}px ${heartGlowColor})`,
                    transition: 'fill 0.5s ease, filter 0.5s ease',
                  }}
                />
              </g>
            </Tooltip>

            {/* Pancreas Path centered at (100, 138) */}
            <Tooltip
              title={
                <Box sx={{ p: 1 }}>
                  <Typography variant="subtitle2" fontWeight={800}>Diabetes Risk Profile</Typography>
                  <Typography variant="body2">Diabetes Risk: {diabetesRisk.toFixed(1)}%</Typography>
                  <Typography variant="body2">Confidence: {latestPrediction?.diabetesConfidence || 'High'}</Typography>
                  <Typography variant="body2" sx={{ fontSize: 9 }}>
                    Prediction: {latestPrediction?.diabetesPrediction === 1 ? 'Diabetes Risk Detected' : 'Normal'}
                  </Typography>
                </Box>
              }
              arrow
            >
              <g style={{ cursor: 'pointer' }}>
                <path
                  d="M 90,138 C 90,134 110,134 110,138 C 110,142 90,142 90,138 Z"
                  style={{
                    fill: getPancreasColor(diabetesRisk),
                    filter: `drop-shadow(0px 0px ${4 + (diabetesRisk / 10)}px ${getPancreasColor(diabetesRisk)})`,
                    transition: 'fill 0.5s ease, filter 0.5s ease',
                  }}
                />
              </g>
            </Tooltip>
          </svg>
        </Box>

        {/* Vertical Risk Scale */}
        <Box sx={{ display: 'flex', alignItems: 'center', height: 180 }}>
          <Box sx={{ width: 10, height: 180, borderRadius: 5, background: 'linear-gradient(to bottom, #388e3c 0%, #fbc02d 40%, #ef5350 75%, #d32f2f 100%)', position: 'relative' }}>
            <Box
              sx={{
                position: 'absolute',
                left: -8,
                top: `calc(${100 - healthScore}% - 5px)`,
                width: 0,
                height: 0,
                borderTop: '5px solid transparent',
                borderBottom: '5px solid transparent',
                borderLeft: '9px solid #1976d2',
                filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.25))',
                transition: 'top 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', height: 180, justifyContent: 'space-between', ml: 1.5 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, color: '#388e3c', fontSize: 9.5 }}>Low</Typography>
            <Typography variant="caption" sx={{ fontWeight: 800, color: '#fbc02d', fontSize: 9.5 }}>Moderate</Typography>
            <Typography variant="caption" sx={{ fontWeight: 800, color: '#ef5350', fontSize: 9.5 }}>High</Typography>
            <Typography variant="caption" sx={{ fontWeight: 800, color: '#d32f2f', fontSize: 9.5 }}>Critical</Typography>
          </Box>
        </Box>
      </Box>

      {/* Health Twin Status Grid */}
      <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2, width: '100%' }}>
        <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
          Health Twin Status
        </Typography>
        <Divider sx={{ mb: 1 }} />
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>AI Status</Typography>
            <Typography fontWeight={750} variant="body2" color={wsConnected ? 'success.main' : 'warning.main'}>
              {wsConnected ? 'AI Connected' : 'Waiting for Prediction'}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Wearable Connected</Typography>
            <Typography fontWeight={750} variant="body2" color={wsConnected ? 'success.main' : 'text.secondary'}>
              {wsConnected ? 'CONNECTED' : 'OFFLINE'}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Last Updated</Typography>
            <Typography fontWeight={750} variant="caption" sx={{ display: 'block', fontSize: 10.5 }}>
              {latestPrediction?.timestamp ? formatDateTime(latestPrediction.timestamp) : 'N/A'}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Prediction Time</Typography>
            <Typography fontWeight={750} variant="caption" sx={{ display: 'block', fontSize: 10.5 }}>
              {latestPrediction?.timestamp ? new Date(latestPrediction.timestamp).toLocaleTimeString() : 'N/A'}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.cvdRisk === nextProps.cvdRisk &&
    prevProps.diabetesRisk === nextProps.diabetesRisk &&
    prevProps.healthScore === nextProps.healthScore &&
    prevProps.wsConnected === nextProps.wsConnected &&
    prevProps.simulationMode === nextProps.simulationMode &&
    prevProps.latestPrediction?.timestamp === nextProps.latestPrediction?.timestamp
  );
});

function CircularHealthScoreGauge({ percentage, label, color }) {
  const radius = 64;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <Box sx={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg height={radius * 2} width={radius * 2}>
        <circle
          stroke="#eee"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease' }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <Box
        sx={{
          top: stroke * 2,
          left: stroke * 2,
          bottom: stroke * 2,
          right: stroke * 2,
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h5" fontWeight={900} component="div" color="text.primary">
          {Math.round(percentage)}
        </Typography>
        <Typography variant="caption" sx={{ fontSize: 9, color: 'text.secondary', fontWeight: 700 }}>
          Health Score
        </Typography>
      </Box>
      <Typography variant="subtitle2" fontWeight={850} sx={{ mt: 1, color }}>
        {label}
      </Typography>
    </Box>
  );
}

export default function PatientDetails() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [patient, setPatient] = useState(null);
  const [latestVitals, setLatestVitals] = useState(null);
  const [vitalsHistory, setVitalsHistory] = useState([]);
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [twin, setTwin] = useState(null);
  
  const [recentClinicalAlerts, setRecentClinicalAlerts] = useState([]);
  const latestTimestampRef = useRef(0);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const pData = await patientService.get(patientId);
      setPatient(pData);

      const [vLatest, vHist, hTwin, pHist, pAlerts] = await Promise.allSettled([
        vitalsService.latest(patientId),
        vitalsService.history(patientId),
        healthTwinService.get(patientId),
        predictionService.history(patientId),
        alertService.getPatientHistory(patientId),
      ]);

      const loadedVitals = vLatest.status === 'fulfilled' ? vLatest.value : null;
      setLatestVitals(loadedVitals);
      if (loadedVitals && loadedVitals.timestamp) {
        latestTimestampRef.current = new Date(loadedVitals.timestamp).getTime();
      }
      setVitalsHistory(vHist.status === 'fulfilled' ? vHist.value : []);
      
      const loadedPredictions = pHist.status === 'fulfilled' ? pHist.value : [];
      setPredictionHistory(loadedPredictions);
      setTwin(hTwin.status === 'fulfilled' ? hTwin.value : null);
      setRecentClinicalAlerts(pAlerts.status === 'fulfilled' ? (pAlerts.value || []) : []);

      if (loadedVitals && loadedVitals.simulationMode) {
        setSimulationMode(loadedVitals.simulationMode);
      }

      if (loadedPredictions.length > 0) {
        const exp = await explainabilityService.byPrediction(loadedPredictions[0].id).catch(() => null);
        setLatestExplanation(exp);
      }
    } catch (err) {
      setError(normalizeError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [patientId]);

  // Establish WebSockets connection + 6-second polling fallback with clean teardown
  useEffect(() => {
    if (!patientId) return undefined;

    const gatewayWsUrl = `ws://localhost:8080/ws/predictions`;
    const directWsUrl = `ws://localhost:8086/ws/predictions`;
    console.log('[Patient 360 WS] Connecting to WebSocket at: ' + gatewayWsUrl);
    
    let socket = null;
    let attemptedDirect = false;

    const connectWs = (url) => {
      try {
        socket = new WebSocket(url);

        socket.onopen = () => {
          console.log('[Patient 360 WS] WebSocket connection established at: ' + url);
          setWsConnected(true);
        };

        socket.onmessage = async (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.patientId === patientId) {
              console.log('[Patient 360 WS] Live prediction/vital update received via WebSocket.');
              
              const [vLatest, vHist, hTwin, pAlerts] = await Promise.allSettled([
                vitalsService.latest(patientId),
                vitalsService.history(patientId),
                healthTwinService.get(patientId),
                alertService.getPatientHistory(patientId),
              ]);

              if (vLatest.status === 'fulfilled' && vLatest.value) {
                setLatestVitals(vLatest.value);
                if (vLatest.value.timestamp) {
                  latestTimestampRef.current = new Date(vLatest.value.timestamp).getTime();
                }
              }
              if (vHist.status === 'fulfilled') setVitalsHistory(vHist.value);
              if (hTwin.status === 'fulfilled') setTwin(hTwin.value);
              if (pAlerts.status === 'fulfilled') setRecentClinicalAlerts(pAlerts.value || []);

              const newPrediction = {
                id: payload.predictionId,
                timestamp: payload.timestamp,
                cvdPrediction: payload.cvd?.prediction,
                cvdProbability: payload.cvd?.probability,
                cvdRiskLevel: payload.cvd?.riskLevel,
                cvdConfidence: payload.cvd?.confidence,
                diabetesPrediction: payload.diabetes?.prediction,
                diabetesProbability: payload.diabetes?.probability,
                diabetesRiskLevel: payload.diabetes?.riskLevel,
                diabetesConfidence: payload.diabetes?.confidence,
                modelVersion: payload.modelVersion || 'v1.0.0'
              };

              setPredictionHistory((prev) => {
                if (prev.some((p) => p.id === payload.predictionId)) {
                  return prev;
                }
                return [newPrediction, ...prev];
              });

              const exp = await explainabilityService.byPrediction(payload.predictionId).catch(() => null);
              setLatestExplanation(exp);
            }
          } catch (ex) {
            console.error('Error handling WebSocket message:', ex);
          }
        };

        socket.onclose = () => {
          setWsConnected(false);
        };

        socket.onerror = (err) => {
          if (!attemptedDirect && url.includes('8080')) {
            attemptedDirect = true;
            console.warn('[Patient 360 WS] Gateway WS handshake error. Falling back to direct WS at: ' + directWsUrl);
            connectWs(directWsUrl);
          } else {
            console.error('WebSocket Error:', err);
          }
        };
      } catch (err) {
        if (!attemptedDirect) {
          attemptedDirect = true;
          connectWs(directWsUrl);
        }
      }
    };

    connectWs(gatewayWsUrl);

    // Setup 6-second polling fallback that respects timestamp ordering
    const pollInterval = setInterval(async () => {
      try {
        const [vLatest, pAlerts] = await Promise.all([
          vitalsService.latest(patientId).catch(() => null),
          alertService.getPatientHistory(patientId).catch(() => []),
        ]);

        if (vLatest && vLatest.timestamp) {
          const vTime = new Date(vLatest.timestamp).getTime();
          if (vTime >= latestTimestampRef.current) {
            latestTimestampRef.current = vTime;
            setLatestVitals(vLatest);
            if (vLatest.simulationMode) setSimulationMode(vLatest.simulationMode);
          }
        }
        if (pAlerts) setRecentClinicalAlerts(pAlerts);
      } catch (err) {
        console.warn('[Patient 360 Poll] Fallback poll error:', err);
      }
    }, 6000);

    return () => {
      clearInterval(pollInterval);
      if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
        socket.close();
      }
    };
  }, [patientId, retryTrigger]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleModeChange = async (event) => {
    const newMode = event.target.value;
    setSimulationMode(newMode);
    try {
      await apiClient.post(`/api/vitals/simulation/mode/${patientId}`, { mode: newMode });
    } catch (err) {
      alert('Failed to update simulation mode: ' + normalizeError(err));
    }
  };

  const latestPrediction = predictionHistory.length > 0 ? predictionHistory[0] : null;

  const alerts = useMemo(() => {
    const list = [];
    if (!latestVitals) return list;

    const hr = latestVitals.heartRate;
    const spo2 = latestVitals.oxygenSaturation;
    const temp = latestVitals.temperature;
    const glucose = latestVitals.glucose;

    if (hr && hr > 100) {
      list.push({ type: 'High HR', message: `Heart Rate elevated at ${hr} bpm (threshold: 100)`, severity: 'error', time: latestVitals.timestamp });
    } else if (hr && hr < 50) {
      list.push({ type: 'Low HR', message: `Heart Rate low at ${hr} bpm (threshold: 50)`, severity: 'warning', time: latestVitals.timestamp });
    }

    if (spo2 && spo2 < 90) {
      list.push({ type: 'Low SpO₂', message: `SpO₂ low at ${spo2}% (threshold: 90%)`, severity: 'error', time: latestVitals.timestamp });
    }

    if (temp && temp > 100.4) {
      list.push({ type: 'Fever', message: `High Temperature at ${temp} °F (threshold: 100.4 °F)`, severity: 'warning', time: latestVitals.timestamp });
    }

    if (glucose && glucose > 140) {
      list.push({ type: 'Hyperglycemia', message: `Blood Sugar elevated at ${glucose} mg/dL (threshold: 140)`, severity: 'error', time: latestVitals.timestamp });
    }

    if (latestVitals.bloodPressure) {
      const parts = latestVitals.bloodPressure.split('/');
      if (parts.length === 2) {
        const sys = parseInt(parts[0], 10);
        const dia = parseInt(parts[1], 10);
        if (sys > 140 || dia > 90) {
          list.push({ type: 'Hypertension', message: `Blood Pressure high at ${latestVitals.bloodPressure} (threshold: 140/90)`, severity: 'error', time: latestVitals.timestamp });
        }
      }
    }

    return list;
  }, [latestVitals]);

  if (loading) return <LoadingState label="Loading Patient 360 Dashboard" />;
  if (error) return <ErrorState message={error} onRetry={loadData} />;
  if (!patient) return <EmptyState title="Patient not found" message="This patient record could not be loaded." onRetry={loadData} />;

  const deviceInfo = {
    deviceId: latestVitals?.deviceId || 'DEV-N/A',
    name: latestVitals?.deviceName || 'Wearable Watch v4',
    type: latestVitals?.deviceType || 'Smartwatch',
    manufacturer: latestVitals?.manufacturer || 'MediSphere Corp',
    firmware: latestVitals?.firmwareVersion || 'v2.1.8-LTS',
    battery: latestVitals?.batteryLevel != null ? `${latestVitals.batteryLevel}%` : '85%',
    syncTime: latestVitals?.timestamp ? formatDateTime(latestVitals.timestamp) : 'N/A',
  };

  const trendsData = vitalsHistory.slice().reverse().map((v) => {
    const timeVal = new Date(v.timestamp).getTime();
    const nearestPred = predictionHistory.find((p) => Math.abs(new Date(p.timestamp).getTime() - timeVal) < 60000);
    
    let sys = 120, dia = 80;
    if (v.bloodPressure) {
      const parts = v.bloodPressure.split('/');
      if (parts.length === 2) {
        sys = parseInt(parts[0], 10) || 120;
        dia = parseInt(parts[1], 10) || 80;
      }
    }

    return {
      time: new Date(v.timestamp).toLocaleTimeString(),
      heartRate: v.heartRate,
      systolicBP: sys,
      diastolicBP: dia,
      temperature: v.temperature,
      oxygenSaturation: v.oxygenSaturation || v.oxygenLevel || 98,
      respiration: v.respiration || 16,
      glucose: v.glucose || 90,
      cvdRisk: nearestPred ? nearestPred.cvdProbability * 100 : null,
      diabetesRisk: nearestPred ? nearestPred.diabetesProbability * 100 : null,
    };
  });

  // Calculate Health Score
  const cvdVal = latestPrediction ? (latestPrediction.cvdProbability || 0) * 100 : 0;
  const diabVal = latestPrediction ? (latestPrediction.diabetesProbability || 0) * 100 : 0;
  const healthScore = Math.round(100 - Math.max(cvdVal, diabVal));

  const getRiskLevel = () => {
    if (!latestPrediction) return 'LOW';
    const maxProb = Math.max(latestPrediction.cvdProbability || 0, latestPrediction.diabetesProbability || 0);
    if (maxProb >= 0.8) return 'CRITICAL';
    if (maxProb >= 0.6) return 'HIGH';
    if (maxProb >= 0.3) return 'MODERATE';
    return 'LOW';
  };

  const getRiskColor = (prob) => {
    if (!prob && prob !== 0) return '#757575';
    if (prob >= 0.8) return '#d32f2f';
    if (prob >= 0.6) return '#ef5350';
    if (prob >= 0.3) return '#fbc02d';
    return '#388e3c';
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#388e3c';
    if (score >= 60) return '#fbc02d';
    return '#d32f2f';
  };

  const inlineStyles = `
    @keyframes heartbeat {
      0% { transform: scale(1); }
      14% { transform: scale(1.16); }
      28% { transform: scale(1); }
      42% { transform: scale(1.16); }
      70% { transform: scale(1); }
    }
    @keyframes pulse-green {
      0% { transform: scale(0.95); opacity: 0.6; }
      50% { transform: scale(1.2); opacity: 1; }
      100% { transform: scale(0.95); opacity: 0.6; }
    }
  `;

  return (
    <Box sx={{ pb: 5 }}>
      <style>{inlineStyles}</style>
      <PageHeader
        title="Patient 360 Dashboard"
        subtitle={`Live monitoring workspace for ${fullName(patient)}`}
        action={{
          label: 'Edit Profile',
          startIcon: <MdEdit />,
          onClick: () => navigate(`/patients/${patient.patientId}/edit`),
        }}
      />

      {/* Patient Header Grid Container */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2.2fr 1fr 1fr' }, gap: 3, mb: 3 }}>
        {/* Profile Card */}
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" spacing={3} sx={{ alignItems: 'center' }}>
              <Avatar
                src={patient.photoUrl || ''}
                sx={{ width: 84, height: 84, fontSize: 32, bgcolor: 'primary.main', border: '3px solid #1976d2', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
              >
                {!patient.photoUrl && <MdPerson />}
              </Avatar>
              <Box sx={{ width: '100%' }}>
                <Typography variant="h5" fontWeight={900} color="primary.main">{fullName(patient)}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                  PID: <strong>{patient.patientId}</strong>
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Gender / Age</Typography>
                    <Typography fontWeight={700} variant="body2">{patient.gender || 'N/A'} / {calculateAge(patient.dob)} Yrs</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Blood Group</Typography>
                    <Typography fontWeight={700} variant="body2">{twin?.bloodGroup || 'O+'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Phone Number</Typography>
                    <Typography fontWeight={700} variant="body2">{patient.phone || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Assigned Doctor</Typography>
                    <Typography fontWeight={700} variant="body2">Dr. Robert Chen</Typography>
                  </Box>
                </Box>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Last Visit Card */}
        <Card sx={{ borderRadius: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <CardContent sx={{ p: 2.5, textAlign: 'center' }}>
            <Box sx={{ display: 'inline-flex', p: 1, bgcolor: 'primary.light', borderRadius: 2, color: 'primary.main', mb: 1 }}>
              <MdLocalHospital size={22} />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Last Visit</Typography>
            <Typography fontWeight={900} variant="h6" sx={{ my: 0.5 }}>12 May 2025</Typography>
            <Typography variant="caption" color="text.secondary">Dr. Robert Chen (MediSphere Gen)</Typography>
          </CardContent>
        </Card>

        {/* Next Appointment Card */}
        <Card sx={{ borderRadius: 2, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <CardContent sx={{ p: 2.5, textAlign: 'center' }}>
            <Box sx={{ display: 'inline-flex', p: 1, bgcolor: 'secondary.light', borderRadius: 2, color: 'secondary.main', mb: 1 }}>
              <MdCalendarToday size={22} />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>Next Appointment</Typography>
            <Typography fontWeight={900} variant="h6" sx={{ my: 0.5 }}>20 May 2025</Typography>
            <Typography variant="caption" color="text.secondary">10:00 AM (Dr. Robert Chen)</Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="Patient 360 Tabs" variant="scrollable" scrollButtons="auto">
          <Tab label="Overview" icon={<MdPerson />} iconPosition="start" />
          <Tab label="Vitals Trend" icon={<MdTrendingUp />} iconPosition="start" />
          <Tab label="Lab Results" icon={<MdScience />} iconPosition="start" />
          <Tab label="Medications" icon={<MdMedication />} iconPosition="start" />
          <Tab label="History" icon={<MdTimeline />} iconPosition="start" />
          <Tab label="Documents" icon={<MdFolder />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* 1. Overview Tab */}
      <TabPanel value={tabValue} index={0}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr 1.2fr' }, gap: 3, mb: 3 }}>
          {/* Column 1: Health Twin Card */}
          <Card sx={{ borderRadius: 2 }}>
            <DigitalHealthTwinAnatomy
              cvdRisk={cvdVal}
              diabetesRisk={diabVal}
              healthScore={healthScore}
              latestPrediction={latestPrediction}
              wsConnected={wsConnected}
              simulationMode={simulationMode}
            />
          </Card>

          {/* Column 2: Latest Vitals Card */}
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MdFavorite color="#e53935" /> Latest Wearable Vitals
                </Typography>
                {latestVitals && (
                  <Chip
                    icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#2e7d32', ml: 1 }} />}
                    label={`Last updated: ${new Date(latestVitals.timestamp || Date.now()).toLocaleTimeString()}`}
                    size="small"
                    color="success"
                    variant="outlined"
                    sx={{ fontWeight: 700, fontSize: 11 }}
                  />
                )}
              </Box>
              <Divider sx={{ mb: 2 }} />
              {latestVitals ? (
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Box sx={{ color: 'error.main', fontSize: 20, display: 'flex' }}><MdFavorite /></Box>
                      <Typography variant="body2" color="text.secondary">Heart Rate</Typography>
                    </Stack>
                    <Typography fontWeight={800} variant="body1">{latestVitals.heartRate} bpm</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Box sx={{ color: 'primary.main', fontSize: 20, display: 'flex' }}><MdTrendingUp /></Box>
                      <Typography variant="body2" color="text.secondary">Blood Pressure</Typography>
                    </Stack>
                    <Typography fontWeight={800} variant="body1">{latestVitals.bloodPressure}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Box sx={{ color: 'info.main', fontSize: 20, display: 'flex' }}><MdScience /></Box>
                      <Typography variant="body2" color="text.secondary">SpO₂</Typography>
                    </Stack>
                    <Typography fontWeight={800} variant="body1">{latestVitals.oxygenSaturation || latestVitals.oxygenLevel}%</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Box sx={{ color: 'secondary.main', fontSize: 20, display: 'flex' }}><MdTimeline /></Box>
                      <Typography variant="body2" color="text.secondary">Respiration</Typography>
                    </Stack>
                    <Typography fontWeight={800} variant="body1">{latestVitals.respiration || 16} breaths/min</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Box sx={{ color: 'warning.main', fontSize: 20, display: 'flex' }}><MdNotificationsActive /></Box>
                      <Typography variant="body2" color="text.secondary">Temperature</Typography>
                    </Stack>
                    <Typography fontWeight={800} variant="body1">{latestVitals.temperature} °F</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Box sx={{ color: 'secondary.main', fontSize: 20, display: 'flex' }}><MdMedication /></Box>
                      <Typography variant="body2" color="text.secondary">Blood Sugar</Typography>
                    </Stack>
                    <Typography fontWeight={800} variant="body1">{latestVitals.glucose || 90} mg/dL</Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">Simulation Mode</Typography>
                    <Chip label={latestVitals.simulationMode || 'NORMAL'} size="small" color={latestVitals.simulationMode === 'NORMAL' ? 'default' : 'error'} sx={{ fontWeight: 800 }} />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary">Device</Typography>
                    <Typography fontWeight={750} variant="caption">{latestVitals.deviceName || 'Smartwatch Active v4'}</Typography>
                  </Box>
                </Stack>
              ) : (
                <EmptyState title="No Vitals Available" message="Smartwatch simulation is starting up..." />
              )}
            </CardContent>
          </Card>

          {/* Recent Clinical Alerts Card */}
          <Card sx={{ borderRadius: 2, mt: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MdNotificationsActive color="#d32f2f" /> Recent Clinical Alerts
                </Typography>
                <Button size="small" onClick={() => navigate('/alerts')}>View All Alerts</Button>
              </Box>
              <Divider sx={{ mb: 2 }} />
              {recentClinicalAlerts.length > 0 ? (
                <Stack spacing={1.5}>
                  {recentClinicalAlerts.slice(0, 5).map((al) => (
                    <Box key={al.alertId || al.id} sx={{ p: 1.5, bgcolor: '#fafafa', borderRadius: 2, borderLeft: al.severity === 'CRITICAL' ? '4px solid #d32f2f' : '4px solid #ef6c00' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1a237e' }}>
                          {al.condition}
                        </Typography>
                        <Chip
                          label={al.severity}
                          size="small"
                          color={al.severity === 'CRITICAL' ? 'error' : 'warning'}
                          sx={{ fontWeight: 800, height: 20, fontSize: 10 }}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        {al.message}
                      </Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          {al.detectedAt ? new Date(al.detectedAt).toLocaleTimeString() : 'Recent'}
                        </Typography>
                        <Chip label={al.status} size="small" variant="outlined" sx={{ height: 18, fontSize: 10 }} />
                      </Box>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <EmptyState title="No Active Alerts" message="No abnormal clinical thresholds detected for this patient." />
              )}
            </CardContent>
          </Card>

          {/* Column 3: Health Summary Card */}
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography variant="h6" fontWeight={800} gutterBottom sx={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 1 }}>
                Health Summary Profile
              </Typography>
              <Divider sx={{ mb: 3, width: '100%' }} />

              <CircularHealthScoreGauge
                percentage={healthScore}
                label={`Health Index: ${getRiskLevel()}`}
                color={getScoreColor(healthScore)}
              />

              <Stack spacing={1.5} sx={{ mt: 3, width: '100%' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Overall Health Score:</Typography>
                  <Typography variant="body2" fontWeight={850} color={getScoreColor(healthScore)}>{healthScore}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Heart Disease Risk:</Typography>
                  <Typography variant="body2" fontWeight={800} color={getRiskColor(latestPrediction?.cvdProbability)}>
                    {latestPrediction ? `${(latestPrediction.cvdProbability * 100).toFixed(0)}%` : 'N/A'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Diabetes Risk:</Typography>
                  <Typography variant="body2" fontWeight={800} color={getRiskColor(latestPrediction?.diabetesProbability)}>
                    {latestPrediction ? `${(latestPrediction.diabetesProbability * 100).toFixed(0)}%` : 'N/A'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Prediction Confidence:</Typography>
                  <Typography variant="body2" fontWeight={750}>{latestPrediction?.cvdConfidence || 'High'}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Overall Risk Level:</Typography>
                  <Chip
                    label={getRiskLevel()}
                    color={getRiskLevel() === 'CRITICAL' || getRiskLevel() === 'HIGH' ? 'error' : getRiskLevel() === 'MODERATE' ? 'warning' : 'success'}
                    size="small"
                    sx={{ fontWeight: 800 }}
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">Latest Timestamp:</Typography>
                  <Typography variant="body2" fontWeight={700} sx={{ fontSize: 11 }}>
                    {latestPrediction?.timestamp ? formatDateTime(latestPrediction.timestamp) : 'N/A'}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Box>

        {/* Bottom Summary Cards Container */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }, gap: 2, mb: 3 }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={800}>FHIR Records</Typography>
              <Typography variant="h6" fontWeight={900} color="primary.main">2,457</Typography>
            </CardContent>
          </Card>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={800}>Documents</Typography>
              <Typography variant="h6" fontWeight={900} color="primary.main">{1 + (patient.documents?.length || 0)}</Typography>
            </CardContent>
          </Card>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={800}>Allergies</Typography>
              <Typography variant="h6" fontWeight={900} color="primary.main">{twin?.allergies?.length || 1}</Typography>
            </CardContent>
          </Card>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={800}>Chronic Conditions</Typography>
              <Typography variant="h6" fontWeight={900} color="primary.main">{twin?.chronicDiseases?.length || 1}</Typography>
            </CardContent>
          </Card>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={800}>Medications</Typography>
              <Typography variant="h6" fontWeight={900} color="primary.main">{twin?.currentMedications?.length || 2}</Typography>
            </CardContent>
          </Card>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={800}>Clinical Alerts</Typography>
              <Typography variant="h6" fontWeight={900} color={alerts.length > 0 ? 'error.main' : 'success.main'}>{alerts.length}</Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Smartwatch Wearable Device Meta Info Card */}
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2 }}>
              <Typography variant="h6" fontWeight={800} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MdWatch /> Smartwatch Wearable Device Configuration
              </Typography>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Typography variant="subtitle2" fontWeight={800}>Simulation Mode:</Typography>
                <FormControl size="small">
                  <Select value={simulationMode} onChange={handleModeChange} sx={{ borderRadius: 2, fontWeight: 700 }}>
                    <MenuItem value="NORMAL">Normal Mode</MenuItem>
                    <MenuItem value="EXERCISE">Exercise Mode</MenuItem>
                    <MenuItem value="SLEEPING">Sleeping Mode</MenuItem>
                    <MenuItem value="HYPERTENSION">Hypertension</MenuItem>
                    <MenuItem value="DIABETES">Diabetes Mode</MenuItem>
                    <MenuItem value="EMERGENCY">Emergency Mode</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Stack>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(6, 1fr)' }, gap: 2 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Device ID</Typography>
                <Typography fontWeight={750} variant="body2">{deviceInfo.deviceId}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Device Model</Typography>
                <Typography fontWeight={750} variant="body2">{deviceInfo.name}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Battery</Typography>
                <Typography fontWeight={750} variant="body2">{deviceInfo.battery}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Firmware</Typography>
                <Typography fontWeight={750} variant="body2">{deviceInfo.firmware}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Connection</Typography>
                <Typography fontWeight={750} variant="body2" color={wsConnected ? 'success.main' : 'text.secondary'}>
                  {wsConnected ? 'CONNECTED' : 'DISCONNECTED'}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Last Sync Time</Typography>
                <Typography fontWeight={750} sx={{ fontSize: 11 }} variant="body2">{deviceInfo.syncTime}</Typography>
              </Box>
            </Box>

            {/* Active alerts inside wearable if any */}
            {alerts.length > 0 && (
              <Box sx={{ mt: 2.5 }}>
                <Typography variant="caption" color="error.main" fontWeight={800} sx={{ display: 'block', mb: 1 }}>Active Clinical Alerts:</Typography>
                <List dense sx={{ p: 0 }}>
                  {alerts.map((alert, idx) => (
                    <ListItem key={idx} sx={{ bgcolor: 'error.light', color: 'error.contrastText', mb: 1, borderRadius: 1.5 }}>
                      <ListItemText primary={alert.type} secondary={alert.message} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </CardContent>
        </Card>
      </TabPanel>

      {/* 2. Vitals Trend Tab */}
      <TabPanel value={tabValue} index={1}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr', gap: 3 }}>
          <Card sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={800} gutterBottom>Wearable Vitals & Risk Trends</Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ height: 380 }}>
              {trendsData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Line type="monotone" dataKey="heartRate" stroke="#e53935" strokeWidth={3} name="HR (bpm)" />
                    <Line type="monotone" dataKey="systolicBP" stroke="#1565c0" strokeWidth={3} name="Sys BP" />
                    <Line type="monotone" dataKey="diastolicBP" stroke="#90caf9" strokeWidth={3} name="Dia BP" />
                    <Line type="monotone" dataKey="oxygenSaturation" stroke="#2e7d32" strokeWidth={3} name="SpO2 %" />
                    <Line type="monotone" dataKey="respiration" stroke="#00acc1" strokeWidth={3} name="Respiration" />
                    <Line type="monotone" dataKey="glucose" stroke="#fb8c00" strokeWidth={3} name="Glucose" />
                    <Line type="monotone" dataKey="cvdRisk" stroke="#d81b60" strokeWidth={3} name="CVD Risk %" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No Historical Vitals" message="Start Wearable simulation to see charts." />
              )}
            </Box>
          </Card>
        </Box>
      </TabPanel>

      {/* 3. Lab Results */}
      <TabPanel value={tabValue} index={2}>
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={800} gutterBottom>Laboratory Panels</Typography>
            <Divider sx={{ mb: 2 }} />
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table>
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell><strong>Test Panel</strong></TableCell>
                    <TableCell><strong>Result</strong></TableCell>
                    <TableCell><strong>Biological Reference</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell><strong>Date</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow hover>
                    <TableCell>HbA1c Glycated Hemoglobin</TableCell>
                    <TableCell>5.4 %</TableCell>
                    <TableCell>&lt; 5.7 %</TableCell>
                    <TableCell><Chip label="Normal" color="success" size="small" sx={{ fontWeight: 700 }} /></TableCell>
                    <TableCell>2026-07-10</TableCell>
                  </TableRow>
                  <TableRow hover>
                    <TableCell>Total Cholesterol</TableCell>
                    <TableCell>192 mg/dL</TableCell>
                    <TableCell>&lt; 200 mg/dL</TableCell>
                    <TableCell><Chip label="Normal" color="success" size="small" sx={{ fontWeight: 700 }} /></TableCell>
                    <TableCell>2026-07-10</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </TabPanel>

      {/* 4. Medications */}
      <TabPanel value={tabValue} index={3}>
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={800} gutterBottom>Active Prescription Registry</Typography>
            <Divider sx={{ mb: 2 }} />
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table>
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell><strong>Medication</strong></TableCell>
                    <TableCell><strong>Dosage</strong></TableCell>
                    <TableCell><strong>Frequency</strong></TableCell>
                    <TableCell><strong>Prescribed Date</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow hover>
                    <TableCell><strong>Atorvastatin</strong></TableCell>
                    <TableCell>10 mg</TableCell>
                    <TableCell>Once Daily (Night)</TableCell>
                    <TableCell>2026-06-15</TableCell>
                  </TableRow>
                  <TableRow hover>
                    <TableCell><strong>Metformin HCL</strong></TableCell>
                    <TableCell>500 mg</TableCell>
                    <TableCell>Twice Daily (With meals)</TableCell>
                    <TableCell>2026-06-15</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </TabPanel>

      {/* 5. History */}
      <TabPanel value={tabValue} index={4}>
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={800} gutterBottom>Health & Risk Timeline</Typography>
            <Divider sx={{ mb: 2 }} />
            {predictionHistory.length > 0 ? (
              <List sx={{ p: 0 }}>
                {predictionHistory.map((pred, idx) => (
                  <Box key={pred.id || idx}>
                    <ListItem sx={{ py: 1.5 }}>
                      <ListItemText
                        primary={
                          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                            <Typography fontWeight={700}>
                              {formatDateTime(pred.timestamp)}
                            </Typography>
                            <Chip
                              label={`CVD Risk: ${(pred.cvdProbability * 100).toFixed(0)}%`}
                              size="small"
                              color={pred.cvdPrediction === 1 ? 'error' : 'default'}
                              sx={{ fontWeight: 600 }}
                            />
                            <Chip
                              label={`Diabetes Risk: ${(pred.diabetesProbability * 100).toFixed(0)}%`}
                              size="small"
                              color={pred.diabetesPrediction === 1 ? 'error' : 'default'}
                              sx={{ fontWeight: 600 }}
                            />
                          </Stack>
                        }
                        secondary={`Model Checkpoint: ${pred.modelVersion}`}
                      />
                    </ListItem>
                    {idx < predictionHistory.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            ) : (
              <EmptyState title="No Risk History" message="Risk history logs will populate automatically." />
            )}
          </CardContent>
        </Card>
      </TabPanel>

      {/* 6. Documents */}
      <TabPanel value={tabValue} index={5}>
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={800} gutterBottom>Uploaded EHR Reports & Consent Forms</Typography>
            <Divider sx={{ mb: 2 }} />
            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
              <Table>
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell><strong>Document Name</strong></TableCell>
                    <TableCell><strong>Type</strong></TableCell>
                    <TableCell><strong>Uploaded</strong></TableCell>
                    <TableCell align="right"><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow hover>
                    <TableCell>Signed_Consent_Form_FHIR.pdf</TableCell>
                    <TableCell>Consent Contract</TableCell>
                    <TableCell>2026-07-09</TableCell>
                    <TableCell align="right">
                      <Button size="small" variant="outlined" sx={{ borderRadius: 2 }}>View</Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </TabPanel>
    </Box>
  );
}
