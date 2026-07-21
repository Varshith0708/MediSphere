import { Card, CardContent, Grid, Typography, Alert, Box } from '@mui/material';
import PageHeader from '../components/PageHeader.jsx';
import { MdNetworkCheck } from 'react-icons/md';

export default function FederatedLearningDashboard() {
  const chartUrl = 'http://localhost:5000/model/charts/federated_training_chart.png';

  return (
    <Box>
      <PageHeader title="Federated Learning Workspace" subtitle="Simulated decentralized training and FedAvg parameter aggregation workspace" />

      <Alert severity="info" icon={<MdNetworkCheck size={24} />} sx={{ mb: 3 }}>
        <strong>Simulation Mode Active:</strong> This dashboard simulates a secure Federated Learning setup (FedAvg algorithm) where Hospital A, B, and C train local models on their respective patient data silos without sharing raw data. Parameter updates (weights) are aggregated at our central coordination service to update the global TensorFlow checkpoint.
      </Alert>

      <Grid container spacing={3}>
        {/* Architecture Card */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>FL Topology</Typography>
              <Box sx={{ mt: 2, p: 2, border: '1px dashed #ccc', borderRadius: 2, backgroundColor: 'action.hover' }}>
                <Typography variant="body2" sx={{ mb: 1 }}><strong>1. Local Node Training:</strong></Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                  - Hospital A (3,500 records)
                  - Hospital B (2,200 records)
                  - Hospital C (4,100 records)
                </Typography>
                
                <Typography variant="body2" sx={{ mb: 1 }}><strong>2. Parameters Aggregation:</strong></Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                  - SECURE FedAvg: Weight aggregation using data-volume proportionality.
                </Typography>
                
                <Typography variant="body2" sx={{ mb: 1 }}><strong>3. Global Model Compilation:</strong></Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  - Compiled weights are redeployed dynamically to active nodes for next iteration.
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Chart Card */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Simulated Federated Model Training Metrics</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <img 
                  src={chartUrl} 
                  alt="Federated Learning Training Comparison" 
                  style={{ maxWidth: '100%', borderRadius: 8, border: '1px solid #ddd' }} 
                  onError={(e) => {
                    // Fallback in case Flask server is down or file isn't created
                    e.target.style.display = 'none';
                  }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1, textAlign: 'center' }}>
                FedAvg Loss and Accuracy progression across local nodes vs. aggregated Global Model.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
