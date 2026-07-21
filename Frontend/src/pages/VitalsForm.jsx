import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { MdCloudUpload, MdSave } from 'react-icons/md';
import { useNotification } from '../context/NotificationContext.jsx';
import { vitalsService } from '../services/vitalsService.js';
import { normalizeError } from '../utils/formatters.js';

const emptyForm = {
  heartRate: '',
  bloodPressure: '',
  temperature: '',
  respirationRate: '',
  oxygenSaturation: '',
  timestamp: '',
};

export default function VitalsForm({ patientId, onSaved }) {
  const { showNotification } = useNotification();
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.heartRate) next.heartRate = 'Heart rate is required.';
    else if (Number(form.heartRate) <= 0) next.heartRate = 'Must be a positive number.';
    if (!form.bloodPressure.trim()) next.bloodPressure = 'Blood pressure is required.';
    if (!form.temperature) next.temperature = 'Temperature is required.';
    if (!form.oxygenSaturation) next.oxygenSaturation = 'SpO₂ is required.';
    else if (Number(form.oxygenSaturation) < 0 || Number(form.oxygenSaturation) > 100) {
      next.oxygenSaturation = 'Must be between 0 and 100.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (event) => {
    setForm((curr) => ({ ...curr, [field]: event.target.value }));
    setErrors((curr) => ({ ...curr, [field]: '' }));
  };

  const buildPayload = () => ({
    patientId,
    heartRate: form.heartRate ? Number(form.heartRate) : undefined,
    bloodPressure: form.bloodPressure || undefined,
    temperature: form.temperature ? Number(form.temperature) : undefined,
    respirationRate: form.respirationRate ? Number(form.respirationRate) : undefined,
    oxygenSaturation: form.oxygenSaturation ? Number(form.oxygenSaturation) : undefined,
    timestamp: form.timestamp || new Date().toISOString(),
  });

  const handleSave = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await vitalsService.add(buildPayload());
      showNotification('Vitals saved successfully.', 'success');
      setForm(emptyForm);
      if (onSaved) onSaved();
    } catch (err) {
      showNotification(normalizeError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!validate()) return;
    setPublishing(true);
    try {
      await vitalsService.publish(buildPayload());
      showNotification('Vitals published to Kafka.', 'success');
      setForm(emptyForm);
      if (onSaved) onSaved();
    } catch (err) {
      showNotification(normalizeError(err), 'error');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSave}>
      <Typography variant="h6" gutterBottom>
        Record New Vitals
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Patient ID: <strong>{patientId}</strong>
      </Typography>
      <Divider sx={{ mb: 2.5 }} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          gap: 2,
          mb: 2.5,
        }}
      >
        <TextField
          label="Heart Rate (bpm)"
          type="number"
          value={form.heartRate}
          onChange={handleChange('heartRate')}
          error={Boolean(errors.heartRate)}
          helperText={errors.heartRate || 'e.g. 72'}
          inputProps={{ min: 0 }}
          required
        />
        <TextField
          label="Blood Pressure (mmHg)"
          value={form.bloodPressure}
          onChange={handleChange('bloodPressure')}
          error={Boolean(errors.bloodPressure)}
          helperText={errors.bloodPressure || 'e.g. 120/80'}
          required
        />
        <TextField
          label="Temperature (°F)"
          type="number"
          value={form.temperature}
          onChange={handleChange('temperature')}
          error={Boolean(errors.temperature)}
          helperText={errors.temperature || 'e.g. 98.6'}
          inputProps={{ step: 0.1 }}
          required
        />
        <TextField
          label="Respiration Rate (bpm)"
          type="number"
          value={form.respirationRate}
          onChange={handleChange('respirationRate')}
          helperText="Breaths per minute, e.g. 16"
          inputProps={{ min: 0 }}
        />
        <TextField
          label="Oxygen Saturation SpO₂ (%)"
          type="number"
          value={form.oxygenSaturation}
          onChange={handleChange('oxygenSaturation')}
          error={Boolean(errors.oxygenSaturation)}
          helperText={errors.oxygenSaturation || 'e.g. 98'}
          inputProps={{ min: 0, max: 100 }}
          required
        />
        <TextField
          label="Timestamp"
          type="datetime-local"
          value={form.timestamp}
          onChange={handleChange('timestamp')}
          InputLabelProps={{ shrink: true }}
          helperText="Leave blank to use current time"
        />
      </Box>
      <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={
            publishing ? <CircularProgress size={16} color="inherit" /> : <MdCloudUpload />
          }
          onClick={handlePublish}
          disabled={saving || publishing}
        >
          {publishing ? 'Publishing…' : 'Publish to Kafka'}
        </Button>
        <Button
          type="submit"
          variant="contained"
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <MdSave />}
          disabled={saving || publishing}
        >
          {saving ? 'Saving…' : 'Save Vitals'}
        </Button>
      </Stack>
    </Box>
  );
}
