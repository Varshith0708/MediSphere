import { Alert, Button, Stack } from '@mui/material';
import { MdRefresh } from 'react-icons/md';

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <Stack spacing={2} sx={{ my: 2 }}>
      <Alert severity="error">{message}</Alert>
      {onRetry && (
        <Button startIcon={<MdRefresh />} variant="outlined" onClick={onRetry} sx={{ alignSelf: 'flex-start' }}>
          Retry
        </Button>
      )}
    </Stack>
  );
}