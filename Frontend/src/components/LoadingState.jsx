import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingState({ label = 'Loading' }) {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 260, gap: 2 }}>
      <CircularProgress />
      <Typography color="text.secondary">{label}</Typography>
    </Box>
  );
}