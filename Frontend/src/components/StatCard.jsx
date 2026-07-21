import { Box, Card, CardContent, Stack, Typography } from '@mui/material';

export default function StatCard({ title, value, icon, color = 'primary.main', helper }) {
  return (
    <Card>
      <CardContent>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="text.secondary" variant="body2">{title}</Typography>
            <Typography variant="h4" sx={{ mt: 1 }}>{value}</Typography>
            {helper && <Typography color="text.secondary" variant="caption">{helper}</Typography>}
          </Box>
          <Box sx={{ color, display: 'grid', placeItems: 'center', fontSize: 34 }}>{icon}</Box>
        </Stack>
      </CardContent>
    </Card>
  );
}