import { Box, Button, Typography } from '@mui/material';
import { MdHome } from 'react-icons/md';
import { Link as RouterLink } from 'react-router-dom';

export default function NotFound() {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        textAlign: 'center',
        gap: 3,
      }}
    >
      <Typography
        variant="h1"
        sx={{
          fontSize: { xs: 80, md: 120 },
          fontWeight: 900,
          background: 'linear-gradient(135deg, #1976d2 0%, #63a4ff 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1,
        }}
      >
        404
      </Typography>
      <Box>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Page Not Found
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 400 }}>
          The page you are looking for doesn&apos;t exist or has been moved.
        </Typography>
      </Box>
      <Button
        component={RouterLink}
        to="/"
        variant="contained"
        size="large"
        startIcon={<MdHome />}
      >
        Back to Dashboard
      </Button>
    </Box>
  );
}
