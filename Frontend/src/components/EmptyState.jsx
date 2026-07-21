import { Box, Typography } from '@mui/material';

export default function EmptyState({ title = 'No data yet', message = 'Records will appear here when available.', icon }) {
  return (
    <Box sx={{ py: 5, px: 2, textAlign: 'center', color: 'text.secondary' }}>
      {icon && <Box sx={{ fontSize: 42, mb: 1 }}>{icon}</Box>}
      <Typography variant="h6" color="text.primary">{title}</Typography>
      <Typography>{message}</Typography>
    </Box>
  );
}