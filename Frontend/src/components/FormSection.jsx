import { Box, Card, CardContent, Divider, Typography } from '@mui/material';

export default function FormSection({ title, children }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
          {title}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Box>{children}</Box>
      </CardContent>
    </Card>
  );
}