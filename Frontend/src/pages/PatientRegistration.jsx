import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { MdSave } from 'react-icons/md';
import { useNavigate, useParams } from 'react-router-dom';
import ErrorState from '../components/ErrorState.jsx';
import FormSection from '../components/FormSection.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { patientService } from '../services/patientService.js';
import { normalizeError } from '../utils/formatters.js';

const emptyForm = {
  patientId: '',
  firstName: '',
  lastName: '',
  gender: '',
  dob: '',
  email: '',
  phone: '',
  address: '',
  bloodGroup: '',
  height: '',
  weight: '',
  emergencyContact: '',
  medicalHistory: '',
  insuranceNumber: '',
  createdAt: '',
};

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function PatientRegistration() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const isEdit = Boolean(patientId);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [pageError, setPageError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return undefined;
    let mounted = true;
    setLoading(true);
    patientService
      .get(patientId)
      .then((patient) => {
        if (!mounted) return;
        setForm({ ...emptyForm, ...patient, dob: patient.dob || '', createdAt: patient.createdAt || '' });
      })
      .catch((err) => setPageError(normalizeError(err)))
      .finally(() => setLoading(false));
    return () => {
      mounted = false;
    };
  }, [isEdit, patientId]);

  const title = useMemo(() => (isEdit ? 'Edit Patient' : 'Patient Registration'), [isEdit]);

  const validate = () => {
    const nextErrors = {};
    if (!form.patientId.trim()) nextErrors.patientId = 'Patient ID is required.';
    if (!form.firstName.trim()) nextErrors.firstName = 'First name is required.';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name is required.';
    if (!form.gender) nextErrors.gender = 'Gender is required.';
    if (!form.dob) nextErrors.dob = 'Date of birth is required.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (form.height && (Number(form.height) <= 0 || Number.isNaN(Number(form.height)))) {
      nextErrors.height = 'Enter a valid height in cm.';
    }
    if (form.weight && (Number(form.weight) <= 0 || Number.isNaN(Number(form.weight)))) {
      nextErrors.weight = 'Enter a valid weight in kg.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        height: form.height ? Number(form.height) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
        createdAt: form.createdAt || new Date().toISOString().slice(0, 10),
      };
      if (isEdit) {
        await patientService.update(patientId, payload);
        showNotification('Patient updated successfully.', 'success');
      } else {
        await patientService.create(payload);
        showNotification('Patient registered successfully.', 'success');
      }
      navigate(`/patients/${payload.patientId}`);
    } catch (error) {
      showNotification(normalizeError(error), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading patient" />;
  if (pageError) return <ErrorState message={pageError} />;

  return (
    <Box>
      <PageHeader
        title={title}
        subtitle={isEdit ? `Updating record for patient ${patientId}` : 'Register a new patient in the Patient Service'}
      />
      <Card>
        <CardContent>
          <Stack component="form" spacing={3} onSubmit={handleSubmit}>
            {/* Identity */}
            <FormSection title="Identity">
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2 }}>
                <TextField
                  label="Patient ID"
                  value={form.patientId}
                  onChange={handleChange('patientId')}
                  error={Boolean(errors.patientId)}
                  helperText={errors.patientId}
                  disabled={isEdit}
                  required
                />
                <TextField
                  label="First Name"
                  value={form.firstName}
                  onChange={handleChange('firstName')}
                  error={Boolean(errors.firstName)}
                  helperText={errors.firstName}
                  required
                />
                <TextField
                  label="Last Name"
                  value={form.lastName}
                  onChange={handleChange('lastName')}
                  error={Boolean(errors.lastName)}
                  helperText={errors.lastName}
                  required
                />
                <TextField
                  label="Date of Birth"
                  type="date"
                  value={form.dob}
                  onChange={handleChange('dob')}
                  error={Boolean(errors.dob)}
                  helperText={errors.dob}
                  InputLabelProps={{ shrink: true }}
                  required
                />
                <TextField
                  select
                  label="Gender"
                  value={form.gender}
                  onChange={handleChange('gender')}
                  error={Boolean(errors.gender)}
                  helperText={errors.gender}
                  required
                >
                  <MenuItem value="Male">Male</MenuItem>
                  <MenuItem value="Female">Female</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </TextField>
                <TextField
                  select
                  label="Blood Group"
                  value={form.bloodGroup}
                  onChange={handleChange('bloodGroup')}
                >
                  <MenuItem value=""><em>Not specified</em></MenuItem>
                  {BLOOD_GROUPS.map((bg) => (
                    <MenuItem key={bg} value={bg}>{bg}</MenuItem>
                  ))}
                </TextField>
              </Box>
            </FormSection>

            {/* Physical Measurements */}
            <FormSection title="Physical Measurements">
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
                <TextField
                  label="Height (cm)"
                  type="number"
                  value={form.height}
                  onChange={handleChange('height')}
                  error={Boolean(errors.height)}
                  helperText={errors.height || 'e.g. 175'}
                  inputProps={{ min: 0, step: 0.1 }}
                />
                <TextField
                  label="Weight (kg)"
                  type="number"
                  value={form.weight}
                  onChange={handleChange('weight')}
                  error={Boolean(errors.weight)}
                  helperText={errors.weight || 'e.g. 70'}
                  inputProps={{ min: 0, step: 0.1 }}
                />
              </Box>
            </FormSection>

            {/* Contact Information */}
            <FormSection title="Contact Information">
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
                <TextField
                  label="Email"
                  value={form.email}
                  onChange={handleChange('email')}
                  error={Boolean(errors.email)}
                  helperText={errors.email}
                  type="email"
                />
                <TextField
                  label="Phone"
                  value={form.phone}
                  onChange={handleChange('phone')}
                />
                <TextField
                  label="Emergency Contact"
                  value={form.emergencyContact}
                  onChange={handleChange('emergencyContact')}
                  placeholder="Name and phone number"
                  sx={{ gridColumn: { md: '1 / -1' } }}
                />
              </Box>
              <TextField
                label="Address"
                value={form.address}
                onChange={handleChange('address')}
                multiline
                minRows={2}
                fullWidth
                sx={{ mt: 2 }}
              />
            </FormSection>

            {/* Medical Information */}
            <FormSection title="Medical Information">
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
                <TextField
                  label="Insurance Number"
                  value={form.insuranceNumber}
                  onChange={handleChange('insuranceNumber')}
                />
                <TextField
                  label="Created At"
                  type="date"
                  value={form.createdAt}
                  onChange={handleChange('createdAt')}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
              <TextField
                label="Medical History"
                value={form.medicalHistory}
                onChange={handleChange('medicalHistory')}
                multiline
                minRows={3}
                fullWidth
                sx={{ mt: 2 }}
                placeholder="Enter any relevant medical history, conditions, or notes"
              />
            </FormSection>

            {/* Actions */}
            <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
              <Button variant="outlined" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<MdSave />}
                disabled={saving}
              >
                {saving ? 'Saving…' : isEdit ? 'Update Patient' : 'Register Patient'}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}