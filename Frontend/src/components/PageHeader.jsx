import { Box, Button, Stack, Typography } from '@mui/material';

export default function PageHeader({ title, subtitle, action, secondaryAction }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', mb: 3 }}>
      <Box>
        <Typography variant="h4" component="h1">{title}</Typography>
        {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
      </Box>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        {secondaryAction && <Button variant="outlined" {...secondaryAction}>{secondaryAction.label}</Button>}
        {action && <Button variant="contained" {...action}>{action.label}</Button>}
      </Stack>
    </Stack>
  );
}