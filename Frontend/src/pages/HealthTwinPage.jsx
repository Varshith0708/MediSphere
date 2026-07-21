import { useCallback, useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Stack,
  TextField,
  Tooltip,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Checkbox,
  MenuItem,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip as ChartTooltip, CartesianGrid } from 'recharts';
import {
  MdFavorite,
  MdHealthAndSafety,
  MdOpacity,
  MdSpeed,
  MdThermostat,
  MdWarning,
  MdAnalytics,
} from 'react-icons/md';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import InfoCard from '../components/InfoCard.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { healthTwinService } from '../services/healthTwinService.js';
import { patientService } from '../services/patientService.js';
import { vitalsService } from '../services/vitalsService.js';
import { predictionService } from '../services/predictionService.js';
import { explainabilityService } from '../services/explainabilityService.js';
import {
  calculateBmi,
  formatDate,
  formatDateTime,
  fullName,
  healthScoreLabel,
  normalizeError,
} from '../utils/formatters.js';

function HealthScoreGauge({ score }) {
  const value = Number(score);
  if (Number.isNaN(value)) {
    return (
      <Typography variant="body2" color="text.secondary">
        Health score unavailable
      </Typography>
    );
  }
  const label = healthScoreLabel(value);
  const color = value >= 80 ? 'success' : value >= 60 ? 'warning' : 'error';

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h3" fontWeight={900} color={`${color}.main`}>
          {value}
        </Typography>
        <Chip
          label={label}
          color={color}
          icon={value < 60 ? <MdWarning /> : <MdHealthAndSafety />}
        />
      </Stack>
      <LinearProgress
        variant="determinate"
        value={Math.min(value, 100)}
        color={color}
        sx={{ height: 10, borderRadius: 5 }}
      />
      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
        Health Score out of 100
      </Typography>
    </Box>
  );
}

function RiskIndicator({ riskScore }) {
  const value = Number(riskScore);
  if (Number.isNaN(value)) {
    return (
      <Typography variant="body2" color="text.secondary">
        Risk score unavailable
      </Typography>
    );
  }
  const color = value <= 30 ? 'success' : value <= 60 ? 'warning' : 'error';
  const label = value <= 30 ? 'Low Risk' : value <= 60 ? 'Moderate Risk' : 'High Risk';

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h3" fontWeight={900} color={`${color}.main`}>
          {value}
        </Typography>
        <Chip label={label} color={color} icon={<MdWarning />} />
      </Stack>
      <LinearProgress
        variant="determinate"
        value={Math.min(value, 100)}
        color={color}
        sx={{ height: 10, borderRadius: 5 }}
      />
      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
        Risk Score (higher = more risk)
      </Typography>
    </Box>
  );
}

function TwinDetailRow({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={700}>{value ?? 'Not available'}</Typography>
    </Box>
  );
}

export default function HealthTwinPage() {
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState('');

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [twin, setTwin] = useState(null);
  const [healthScore, setHealthScore] = useState(null);
  const [latestVitals, setLatestVitals] = useState(null);
  const [twinLoading, setTwinLoading] = useState(false);
  const [twinError, setTwinError] = useState('');

  // AI Prediction & SHAP States
  const [predictModalOpen, setPredictModalOpen] = useState(false);
  const [predictLoading, setPredictLoading] = useState(false);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [predictionsHistory, setPredictionsHistory] = useState([]);
  
  // Prediction Form States
  const [formData, setFormData] = useState({
    age: 40,
    gender: 1,
    bmi: 25.0,
    systolicBP: 120,
    diastolicBP: 80,
    heartRate: 75,
    maxHeartRate: 150,
    cholesterol: 200,
    glucose: 90,
    hba1c: 5.4,
    smokingStatus: false,
    diabetesStatus: false,
    exerciseAngina: false,
    chestPainType: 'ASY',
    restingEcg: 'Normal',
    oldPeak: 0.0,
    stSlope: 'Flat',
    familyHistory: false
  });

  useEffect(() => {
    patientService
      .list()
      .then(setPatients)
      .catch((err) => setPatientsError(normalizeError(err)))
      .finally(() => setPatientsLoading(false));
  }, []);

  const loadTwinData = useCallback(async (patient) => {
    if (!patient) return;
    setTwinLoading(true);
    setTwinError('');
    setAiPrediction(null);
    try {
      const [twinRes, scoreRes, vitalsRes, latestPredictionRes, historyRes] = await Promise.allSettled([
        healthTwinService.get(patient.patientId),
        healthTwinService.score(patient.patientId),
        vitalsService.latest(patient.patientId),
        predictionService.latest(patient.patientId),
        predictionService.history(patient.patientId),
      ]);
      
      const loadedTwin = twinRes.status === 'fulfilled' ? twinRes.value : null;
      const loadedVitals = vitalsRes.status === 'fulfilled' ? vitalsRes.value : null;
      
      setTwin(loadedTwin);
      setHealthScore(scoreRes.status === 'fulfilled' ? scoreRes.value : null);
      setLatestVitals(loadedVitals);
      setPredictionsHistory(historyRes.status === 'fulfilled' ? historyRes.value : []);
      
      if (latestPredictionRes.status === 'fulfilled' && latestPredictionRes.value) {
        // Fetch SHAP explainability for the latest prediction
        const explanation = await explainabilityService.byPrediction(latestPredictionRes.value.id).catch(() => null);
        setAiPrediction({
          id: latestPredictionRes.value.id,
          cvd: {
            prediction: latestPredictionRes.value.cvdPrediction,
            probability: latestPredictionRes.value.cvdProbability,
            riskLevel: latestPredictionRes.value.cvdRiskLevel,
            confidence: latestPredictionRes.value.cvdConfidence,
            shapExplanation: explanation ? {
              topContributingFeatures: explanation.cvdTopFeatures,
              positiveContributors: explanation.cvdPositiveContributors,
              negativeContributors: explanation.cvdNegativeContributors,
              contributionValues: explanation.cvdShap
            } : null
          },
          diabetes: {
            prediction: latestPredictionRes.value.diabetesPrediction,
            probability: latestPredictionRes.value.diabetesProbability,
            riskLevel: latestPredictionRes.value.diabetesRiskLevel,
            confidence: latestPredictionRes.value.diabetesConfidence,
            shapExplanation: explanation ? {
              topContributingFeatures: explanation.diabetesTopFeatures,
              positiveContributors: explanation.diabetesPositiveContributors,
              negativeContributors: explanation.diabetesNegativeContributors,
              contributionValues: explanation.diabetesShap
            } : null
          },
          modelVersion: latestPredictionRes.value.modelVersion
        });
      }

      if (twinRes.status === 'rejected' && scoreRes.status === 'rejected') {
        setTwinError('No health twin found for this patient.');
      }
      
      // Auto-prefill form data based on fetched demographics and vitals
      if (patient) {
        const age = patient.dob ? new Date().getFullYear() - new Date(patient.dob).getFullYear() : 40;
        const gender = patient.gender?.toLowerCase() === 'female' || patient.gender?.toLowerCase() === 'f' ? 0 : 1;
        const bmi = loadedTwin ? Number(calculateBmi(loadedTwin.height, loadedTwin.weight)) || 25.0 : 25.0;
        
        let sys = 120;
        let dia = 80;
        if (loadedVitals && loadedVitals.bloodPressure) {
          const bpParts = loadedVitals.bloodPressure.split('/');
          if (bpParts.length === 2) {
            sys = parseInt(bpParts[0], 10) || 120;
            dia = parseInt(bpParts[1], 10) || 80;
          }
        }
        
        setFormData(prev => ({
          ...prev,
          age,
          gender,
          bmi,
          systolicBP: sys,
          diastolicBP: dia,
          heartRate: loadedVitals?.heartRate || 75
        }));
      }

    } catch (err) {
      setTwinError(normalizeError(err));
    } finally {
      setTwinLoading(false);
    }
  }, []);

  const handlePatientChange = (_, patient) => {
    setSelectedPatient(patient);
    setTwin(null);
    setHealthScore(null);
    setLatestVitals(null);
    setPredictionsHistory([]);
    if (patient) loadTwinData(patient);
  };

  const handleOpenPredictModal = () => {
    setPredictModalOpen(true);
  };

  const handleClosePredictModal = () => {
    setPredictModalOpen(false);
  };

  const handleFormChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleRunPrediction = async () => {
    if (!selectedPatient) return;
    setPredictLoading(true);
    try {
      const response = await predictionService.predict(selectedPatient.patientId, formData);
      // Fetch explanations for new prediction
      const explanation = await explainabilityService.byPrediction(response.predictionId).catch(() => null);
      
      setAiPrediction({
        id: response.predictionId,
        cvd: {
          ...response.cvd,
          shapExplanation: explanation ? {
            topContributingFeatures: explanation.cvdTopFeatures,
            positiveContributors: explanation.cvdPositiveContributors,
            negativeContributors: explanation.cvdNegativeContributors,
            contributionValues: explanation.cvdShap
          } : response.cvd.shapExplanation
        },
        diabetes: {
          ...response.diabetes,
          shapExplanation: explanation ? {
            topContributingFeatures: explanation.diabetesTopFeatures,
            positiveContributors: explanation.diabetesPositiveContributors,
            negativeContributors: explanation.diabetesNegativeContributors,
            contributionValues: explanation.diabetesShap
          } : response.diabetes.shapExplanation
        },
        modelVersion: response.modelVersion
      });
      const history = await predictionService.history(selectedPatient.patientId).catch(() => []);
      setPredictionsHistory(history);
      setPredictModalOpen(false);
    } catch (err) {
      alert(normalizeError(err));
    } finally {
      setPredictLoading(false);
    }
  };

  if (patientsLoading) return <LoadingState label="Loading patients" />;
  if (patientsError) return <ErrorState message={patientsError} />;

  const bmi = twin ? calculateBmi(twin.height, twin.weight) : null;

  return (
    <Box>
      <PageHeader
        title="Health Twin Profile"
        subtitle="View digital twin profile, risk indicators, and run TensorFlow AI predictions"
      />

      {/* Patient Selector */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ minWidth: 320 }}>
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
            />
          </Box>
          {selectedPatient && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<MdAnalytics />}
              onClick={handleOpenPredictModal}
              sx={{ mt: 3 }}
            >
              Run AI Risk Prediction
            </Button>
          )}
        </CardContent>
      </Card>

      {!selectedPatient && (
        <EmptyState
          title="No patient selected"
          message="Select a patient above to view their digital health twin."
        />
      )}

      {selectedPatient && twinLoading && <LoadingState label="Loading health twin" />}

      {selectedPatient && !twinLoading && twinError && !twin && (
        <EmptyState
          title="No health twin record"
          message={twinError}
        />
      )}

      {selectedPatient && !twinLoading && (twin || healthScore || latestVitals) && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          
          {/* AI RISK PREDICTION SECTION */}
          {aiPrediction && (
            <Card sx={{ borderLeft: '6px solid #1976d2' }}>
              <CardContent>
                <Typography variant="h6" color="primary.main" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MdAnalytics /> TensorFlow AI Prediction Risks (Model {aiPrediction.modelVersion})
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Grid container spacing={3}>
                  {/* CVD Prediction Details */}
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" fontWeight={700} gutterBottom>Cardiovascular Disease (CVD) Risk</Typography>
                    <Box sx={{ p: 2, border: '1px solid #ddd', borderRadius: 2, mb: 2 }}>
                      <RiskIndicator riskScore={aiPrediction.cvd.probability * 100} />
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        Prediction Confidence: <strong>{aiPrediction.cvd.confidence}</strong>
                      </Typography>
                    </Box>
                    {aiPrediction.cvd.shapExplanation && (
                      <Box>
                        <Typography variant="body2" fontWeight={700} gutterBottom>Key Risk Drivers (SHAP)</Typography>
                        <Stack spacing={1}>
                          {aiPrediction.cvd.shapExplanation.positiveContributors?.slice(0, 3).map((feat, idx) => (
                            <Box key={feat} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: 'error.light', borderRadius: 1 }}>
                              <Typography variant="caption" color="error.contrastText">{feat}</Typography>
                              <Typography variant="caption" fontWeight={700} color="error.contrastText">+{aiPrediction.cvd.shapExplanation.contributionValues?.[feat]?.toFixed(3) ?? 'N/A'}</Typography>
                            </Box>
                          ))}
                          {aiPrediction.cvd.shapExplanation.negativeContributors?.slice(0, 2).map((feat, idx) => (
                            <Box key={feat} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: 'success.light', borderRadius: 1 }}>
                              <Typography variant="caption" color="success.contrastText">{feat}</Typography>
                              <Typography variant="caption" fontWeight={700} color="success.contrastText">{aiPrediction.cvd.shapExplanation.contributionValues?.[feat]?.toFixed(3) ?? 'N/A'}</Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}
                  </Grid>

                  {/* Diabetes Prediction Details */}
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" fontWeight={700} gutterBottom>Diabetes Complication Risk</Typography>
                    <Box sx={{ p: 2, border: '1px solid #ddd', borderRadius: 2, mb: 2 }}>
                      <RiskIndicator riskScore={aiPrediction.diabetes.probability * 100} />
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        Prediction Confidence: <strong>{aiPrediction.diabetes.confidence}</strong>
                      </Typography>
                    </Box>
                    {aiPrediction.diabetes.shapExplanation && (
                      <Box>
                        <Typography variant="body2" fontWeight={700} gutterBottom>Key Risk Drivers (SHAP)</Typography>
                        <Stack spacing={1}>
                          {aiPrediction.diabetes.shapExplanation.positiveContributors?.slice(0, 3).map((feat, idx) => (
                            <Box key={feat} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: 'error.light', borderRadius: 1 }}>
                              <Typography variant="caption" color="error.contrastText">{feat}</Typography>
                              <Typography variant="caption" fontWeight={700} color="error.contrastText">+{aiPrediction.diabetes.shapExplanation.contributionValues?.[feat]?.toFixed(3) ?? 'N/A'}</Typography>
                            </Box>
                          ))}
                          {aiPrediction.diabetes.shapExplanation.negativeContributors?.slice(0, 2).map((feat, idx) => (
                            <Box key={feat} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, bgcolor: 'success.light', borderRadius: 1 }}>
                              <Typography variant="caption" color="success.contrastText">{feat}</Typography>
                              <Typography variant="caption" fontWeight={700} color="success.contrastText">{aiPrediction.diabetes.shapExplanation.contributionValues?.[feat]?.toFixed(3) ?? 'N/A'}</Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
              gap: 2,
            }}
          >
            {/* Health Score Card */}
            <InfoCard title="Health Score">
              <HealthScoreGauge score={healthScore?.score ?? twin?.healthScore} />
            </InfoCard>

            {/* Risk Indicator */}
            <InfoCard title="Risk Assessment">
              <RiskIndicator riskScore={twin?.riskScore} />
              {twin?.conditions && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Flagged Conditions
                  </Typography>
                  <Typography fontWeight={700}>{twin.conditions}</Typography>
                </Box>
              )}
            </InfoCard>

            {/* Twin Details */}
            {twin && (
              <InfoCard title="Twin Profile">
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: 2,
                  }}
                >
                  <TwinDetailRow label="Height" value={twin.height ? `${twin.height} cm` : null} />
                  <TwinDetailRow label="Weight" value={twin.weight ? `${twin.weight} kg` : null} />
                  <TwinDetailRow
                    label="BMI"
                    value={bmi ? `${bmi} kg/m²` : null}
                  />
                  <TwinDetailRow label="Blood Group" value={twin.bloodGroup} />
                  <TwinDetailRow label="Last Updated" value={formatDate(twin.lastUpdated)} />
                </Box>
              </InfoCard>
            )}

            {/* Latest Vitals */}
            <InfoCard title="Latest Vitals Snapshot">
              {latestVitals ? (
                <Box>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Recorded:
                    </Typography>
                    <Chip
                      label={formatDateTime(latestVitals.timestamp)}
                      size="small"
                      variant="outlined"
                    />
                  </Stack>
                  <Divider sx={{ mb: 2 }} />
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: 2,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MdFavorite color="#e53935" />
                      <TwinDetailRow
                        label="Heart Rate"
                        value={latestVitals.heartRate != null ? `${latestVitals.heartRate} bpm` : null}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MdSpeed color="#1976d2" />
                      <TwinDetailRow label="Blood Pressure" value={latestVitals.bloodPressure} />
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MdThermostat color="#f57c00" />
                      <TwinDetailRow
                        label="Temperature"
                        value={latestVitals.temperature != null ? `${latestVitals.temperature} °F` : null}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MdOpacity color="#2e7d32" />
                      <TwinDetailRow
                        label="SpO₂"
                        value={latestVitals.oxygenSaturation != null ? `${latestVitals.oxygenSaturation}%` : null}
                      />
                    </Box>
                  </Box>
                </Box>
              ) : (
                <EmptyState title="No vitals snapshot" message="Record vitals in the Vitals workspace." />
              )}
            </InfoCard>
          </Box>

          {/* Historical Prediction Trend Chart */}
          <Card sx={{ mt: 3, p: 2 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <MdAnalytics /> Risk Score Over Time (TensorFlow Models)
            </Typography>
            <Divider sx={{ my: 1.5 }} />
            <Box sx={{ height: 320 }}>
              {predictionsHistory.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={predictionsHistory.slice().reverse().map(p => ({
                    time: new Date(p.timestamp).toLocaleTimeString(),
                    cvd: (p.cvdProbability || 0) * 100,
                    diabetes: (p.diabetesProbability || 0) * 100
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[0, 100]} />
                    <ChartTooltip />
                    <Line type="monotone" dataKey="cvd" stroke="#e53935" name="CVD Risk %" strokeWidth={2} />
                    <Line type="monotone" dataKey="diabetes" stroke="#d81b60" name="Diabetes Risk %" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No Risk History" message="Run a new prediction above to build risk trend logs." />
              )}
            </Box>
          </Card>

          {/* Historical Prediction List Table */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Prediction History Log
              </Typography>
              <Divider sx={{ my: 1.5 }} />
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead sx={{ backgroundColor: 'action.hover' }}>
                    <TableRow>
                      <TableCell><strong>Timestamp</strong></TableCell>
                      <TableCell><strong>CVD Risk Level</strong></TableCell>
                      <TableCell><strong>Diabetes Risk Level</strong></TableCell>
                      <TableCell><strong>Model Version</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {predictionsHistory.length > 0 ? (
                      predictionsHistory.map((pred, idx) => (
                        <TableRow key={pred.id || idx} hover>
                          <TableCell>{formatDateTime(pred.timestamp)}</TableCell>
                          <TableCell>
                            <Chip label={pred.cvdRiskLevel} color={pred.cvdPrediction === 1 ? 'error' : 'success'} size="small" />
                          </TableCell>
                          <TableCell>
                            <Chip label={pred.diabetesRiskLevel} color={pred.diabetesPrediction === 1 ? 'error' : 'success'} size="small" />
                          </TableCell>
                          <TableCell>{pred.modelVersion}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                            No prediction history logs found.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

        </Box>
      )}

      {/* AI PREDICTION DIALOG FORM */}
      <Dialog open={predictModalOpen} onClose={handleClosePredictModal} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <MdAnalytics /> Run TensorFlow AI Prediction Form
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Known patient demographics and latest vitals are prefilled below. Enter the remaining clinical variables to calculate CVD and Diabetes complication risk levels.
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField label="Age (Prefilled)" name="age" type="number" fullWidth disabled value={formData.age} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Gender (Prefilled)" name="gender" select fullWidth disabled value={formData.gender}>
                <MenuItem value={1}>Male</MenuItem>
                <MenuItem value={0}>Female</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField label="BMI (Prefilled)" name="bmi" type="number" fullWidth disabled value={formData.bmi} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Systolic BP (Prefilled)" name="systolicBP" type="number" fullWidth disabled value={formData.systolicBP} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Diastolic BP (Prefilled)" name="diastolicBP" type="number" fullWidth disabled value={formData.diastolicBP} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Heart Rate (Prefilled)" name="heartRate" type="number" fullWidth disabled value={formData.heartRate} />
            </Grid>
            
            <Grid item xs={12}><Divider sx={{ my: 1 }}><Chip label="Missing Clinical Details" size="small" /></Divider></Grid>

            <Grid item xs={6}>
              <TextField label="Total Cholesterol (mg/dL)" name="cholesterol" type="number" fullWidth value={formData.cholesterol} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Glucose (mg/dL)" name="glucose" type="number" fullWidth value={formData.glucose} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Max Heart Rate" name="maxHeartRate" type="number" fullWidth value={formData.maxHeartRate} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="ST OldPeak" name="oldPeak" type="number" inputProps={{ step: 0.1 }} fullWidth value={formData.oldPeak} onChange={handleFormChange} />
            </Grid>
            <Grid item xs={6}>
              <TextField label="Chest Pain Type" name="chestPainType" select fullWidth value={formData.chestPainType} onChange={handleFormChange}>
                <MenuItem value="TA">Typical Angina</MenuItem>
                <MenuItem value="ATA">Atypical Angina</MenuItem>
                <MenuItem value="NAP">Non-Anginal Pain</MenuItem>
                <MenuItem value="ASY">Asymptomatic</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField label="Resting ECG" name="restingEcg" select fullWidth value={formData.restingEcg} onChange={handleFormChange}>
                <MenuItem value="Normal">Normal</MenuItem>
                <MenuItem value="ST">ST-T Wave Abnormality</MenuItem>
                <MenuItem value="LVH">Left Ventricular Hypertrophy</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField label="ST Slope" name="stSlope" select fullWidth value={formData.stSlope} onChange={handleFormChange}>
                <MenuItem value="Up">Upsloping</MenuItem>
                <MenuItem value="Flat">Flat</MenuItem>
                <MenuItem value="Down">Downsloping</MenuItem>
              </TextField>
            </Grid>
            
            <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>

            <Grid item xs={6}>
              <FormControlLabel control={<Checkbox checked={formData.smokingStatus} name="smokingStatus" onChange={handleFormChange} />} label="Current Smoker" />
            </Grid>
            <Grid item xs={6}>
              <FormControlLabel control={<Checkbox checked={formData.diabetesStatus} name="diabetesStatus" onChange={handleFormChange} />} label="Diabetic Diagnosis" />
            </Grid>
            <Grid item xs={6}>
              <FormControlLabel control={<Checkbox checked={formData.exerciseAngina} name="exerciseAngina" onChange={handleFormChange} />} label="Exercise Induced Angina" />
            </Grid>
            <Grid item xs={6}>
              <FormControlLabel control={<Checkbox checked={formData.familyHistory} name="familyHistory" onChange={handleFormChange} />} label="Family History of CVD" />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePredictModal} color="inherit" disabled={predictLoading}>Cancel</Button>
          <Button onClick={handleRunPrediction} color="primary" variant="contained" disabled={predictLoading} startIcon={predictLoading ? <CircularProgress size={20} /> : <MdAnalytics />}>
            {predictLoading ? 'Analyzing...' : 'Calculate Risk'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
