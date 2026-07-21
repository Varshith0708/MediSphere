import {
  Box,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import EmptyState from '../components/EmptyState.jsx';
import { formatDateTime } from '../utils/formatters.js';

function SpO2Chip({ value }) {
  const num = Number(value);
  if (Number.isNaN(num)) return <span>—</span>;
  const color = num >= 95 ? 'success' : num >= 90 ? 'warning' : 'error';
  return <Chip label={`${num}%`} color={color} size="small" />;
}

export default function VitalsHistory({ history }) {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Vitals History
      </Typography>
      <Divider sx={{ mb: 2 }} />
      {!history || history.length === 0 ? (
        <EmptyState
          title="No vitals history"
          message="Record vitals above to see them listed here."
        />
      ) : (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Timestamp</TableCell>
                <TableCell align="center">Heart Rate</TableCell>
                <TableCell align="center">Blood Pressure</TableCell>
                <TableCell align="center">Temp (°F)</TableCell>
                <TableCell align="center">Resp. Rate</TableCell>
                <TableCell align="center">SpO₂</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {history.map((v, index) => (
                <TableRow
                  key={v.id || v.timestamp || index}
                  hover
                  sx={{ '&:last-child td': { border: 0 } }}
                >
                  <TableCell>{formatDateTime(v.timestamp)}</TableCell>
                  <TableCell align="center">
                    {v.heartRate != null ? `${v.heartRate} bpm` : '—'}
                  </TableCell>
                  <TableCell align="center">{v.bloodPressure || '—'}</TableCell>
                  <TableCell align="center">{v.temperature ?? '—'}</TableCell>
                  <TableCell align="center">
                    {v.respirationRate != null ? `${v.respirationRate} bpm` : '—'}
                  </TableCell>
                  <TableCell align="center">
                    <SpO2Chip value={v.oxygenSaturation} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Box>
  );
}
