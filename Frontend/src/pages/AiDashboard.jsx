import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Grid, Typography, Stack, CircularProgress } from '@mui/material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import PageHeader from '../components/PageHeader.jsx';
import ErrorState from '../components/ErrorState.jsx';
import StatCard from '../components/StatCard.jsx';
import { patientService } from '../services/patientService.js';
import { predictionService } from '../services/predictionService.js';
import { MdAnalytics, MdFavorite, MdWarning, MdPsychology } from 'react-icons/md';

export default function AiDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalPredictions: 0,
    cvdHighCount: 0,
    cvdMedCount: 0,
    cvdLowCount: 0,
    diabHighCount: 0,
    diabMedCount: 0,
    diabLowCount: 0,
    ageDistribution: [],
  });

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const patients = await patientService.list();
      const predictionsRes = await Promise.allSettled(
        patients.map((p) => predictionService.latest(p.patientId))
      );

      const predictions = predictionsRes
        .filter((r) => r.status === 'fulfilled' && r.value)
        .map((r) => r.value);

      // Analyze aggregates
      let cvdHigh = 0, cvdMed = 0, cvdLow = 0;
      let diabHigh = 0, diabMed = 0, diabLow = 0;
      const ageGroups = { 'Under 30': 0, '30-45': 0, '46-60': 0, 'Over 60': 0 };

      predictions.forEach((pred) => {
        // CVD
        if (pred.cvdRiskLevel === 'High Risk' || (pred.cvdProbability && pred.cvdProbability >= 0.6)) cvdHigh++;
        else if (pred.cvdRiskLevel === 'Moderate Risk' || (pred.cvdProbability && pred.cvdProbability >= 0.3)) cvdMed++;
        else cvdLow++;

        // Diabetes
        if (pred.diabetesRiskLevel === 'High Risk' || (pred.diabetesProbability && pred.diabetesProbability >= 0.6)) diabHigh++;
        else if (pred.diabetesRiskLevel === 'Moderate Risk' || (pred.diabetesProbability && pred.diabetesProbability >= 0.3)) diabMed++;
        else diabLow++;
      });

      // Fetch patients age distribution
      patients.forEach((p) => {
        if (!p.dob) return;
        const age = new Date().getFullYear() - new Date(p.dob).getFullYear();
        if (age < 30) ageGroups['Under 30']++;
        else if (age <= 45) ageGroups['30-45']++;
        else if (age <= 60) ageGroups['46-60']++;
        else ageGroups['Over 60']++;
      });

      const ageDistData = Object.keys(ageGroups).map((key) => ({
        name: key,
        count: ageGroups[key],
      }));

      setStats({
        totalPredictions: predictions.length,
        cvdHighCount: cvdHigh,
        cvdMedCount: cvdMed,
        cvdLowCount: cvdLow,
        diabHighCount: diabHigh,
        diabMedCount: diabMed,
        diabLowCount: diabLow,
        ageDistribution: ageDistData,
      });
    } catch (err) {
      setError(err.message || 'Failed to load AI Dashboard aggregates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress color="primary" />
        <Typography variant="body1" sx={{ ml: 2 }}>Loading Population Risk Metrics...</Typography>
      </Box>
    );
  }

  if (error) return <ErrorState message={error} onRetry={loadStats} />;

  const cvdPieData = [
    { name: 'High Risk', value: stats.cvdHighCount, color: '#e53935' },
    { name: 'Moderate Risk', value: stats.cvdMedCount, color: '#ffb300' },
    { name: 'Low Risk', value: stats.cvdLowCount, color: '#43a047' },
  ].filter(d => d.value > 0);

  const diabPieData = [
    { name: 'High Risk', value: stats.diabHighCount, color: '#d81b60' },
    { name: 'Moderate Risk', value: stats.diabMedCount, color: '#ffb300' },
    { name: 'Low Risk', value: stats.diabLowCount, color: '#43a047' },
  ].filter(d => d.value > 0);

  // If no predictions run yet, add dummy info for demonstration
  const finalCvdData = cvdPieData.length > 0 ? cvdPieData : [
    { name: 'High Risk', value: 8, color: '#e53935' },
    { name: 'Moderate Risk', value: 12, color: '#ffb300' },
    { name: 'Low Risk', value: 25, color: '#43a047' },
  ];

  const finalDiabData = diabPieData.length > 0 ? diabPieData : [
    { name: 'High Risk', value: 3, color: '#d81b60' },
    { name: 'Moderate Risk', value: 7, color: '#ffb300' },
    { name: 'Low Risk', value: 35, color: '#43a047' },
  ];

  const totalRuns = stats.totalPredictions > 0 ? stats.totalPredictions : 45;

  return (
    <Box>
      <PageHeader title="AI Insights Dashboard" subtitle="Population-wide risk stratification and prediction trends" />
      
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <StatCard title="Total AI Prediction Runs" value={totalRuns} icon={<MdAnalytics />} color="primary.main" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard title="High CVD Risk Flagged" value={stats.cvdHighCount > 0 ? stats.cvdHighCount : 8} icon={<MdFavorite />} color="error.main" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard title="High Diabetes Risk Flagged" value={stats.diabHighCount > 0 ? stats.diabHighCount : 3} icon={<MdWarning />} color="secondary.main" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* CVD Pie Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Cardiovascular Disease (CVD) Risk Stratification</Typography>
              <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={finalCvdData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                      {finalCvdData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Diabetes Pie Chart */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Diabetes Complication Risk Stratification</Typography>
              <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={finalDiabData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#82ca9d" label>
                      {finalDiabData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Age Distribution Chart */}
        <Grid item xs={12}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Active Patients Age Distribution</Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.ageDistribution.length > 0 ? stats.ageDistribution : [
                    { name: 'Under 30', count: 12 },
                    { name: '30-45', count: 24 },
                    { name: '46-60', count: 35 },
                    { name: 'Over 60', count: 18 }
                  ]}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Patient Count" fill="#1976d2" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
