import { useState } from 'react';
import { Box, Button, Card, CardContent, CircularProgress, Container, Stack, TextField, Typography, Alert } from '@mui/material';
import { MdLocalHospital, MdLogin } from 'react-icons/md';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, authLoading } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.username.trim() || !form.password) {
      setError('Username and password are required.');
      return;
    }
    try {
      await login(form.username.trim(), form.password);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default', px: 2 }}>
      <Container maxWidth="sm">
        <Card sx={{ overflow: 'hidden' }}>
          <Box sx={{ bgcolor: 'primary.main', color: '#fff', p: 4 }}>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Box sx={{ fontSize: 42, display: 'grid', placeItems: 'center' }}><MdLocalHospital /></Box>
              <Box>
                <Typography variant="h4">MediSphere</Typography>
                <Typography sx={{ opacity: 0.9 }}>Healthcare Digital Twin Platform</Typography>
              </Box>
            </Stack>
          </Box>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" sx={{ mb: 0.5 }}>Sign in</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>Use your Keycloak credentials to access Milestone 1 operations.</Typography>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
              <TextField label="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} autoComplete="username" fullWidth />
              <TextField label="Password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} autoComplete="current-password" fullWidth />
              <Button type="submit" size="large" variant="contained" startIcon={authLoading ? <CircularProgress color="inherit" size={18} /> : <MdLogin />} disabled={authLoading}>
                {authLoading ? 'Signing in' : 'Login'}
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}