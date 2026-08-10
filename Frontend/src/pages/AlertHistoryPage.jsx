import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  TextField,
  MenuItem,
  Grid,
  CircularProgress,
  TablePagination,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Alert as MuiAlert,
} from '@mui/material';
import {
  MdHistory,
  MdSearch,
  MdFilterList,
  MdArrowBack,
  MdClose,
  MdWarning,
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { alertService } from '../services/alertService.js';

export default function AlertHistoryPage() {
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Details Modal State
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await alertService.getAll(200);
      setAlerts(data || []);
    } catch (err) {
      console.error('Error fetching alert history:', err);
      setError('Failed to load alert history from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Filter & Search Logic
  const filteredAlerts = alerts.filter((alert) => {
    const matchSearch =
      !search ||
      (alert.patientId && alert.patientId.toLowerCase().includes(search.toLowerCase())) ||
      (alert.condition && alert.condition.toLowerCase().includes(search.toLowerCase())) ||
      (alert.message && alert.message.toLowerCase().includes(search.toLowerCase()));

    const matchSeverity = severityFilter === 'ALL' || alert.severity === severityFilter;
    const matchStatus = statusFilter === 'ALL' || alert.status === statusFilter;

    return matchSearch && matchSeverity && matchStatus;
  });

  const getSeverityColor = (severity) => {
    switch ((severity || '').toUpperCase()) {
      case 'CRITICAL': return { bg: '#ffebee', color: '#c62828', border: '#ef5350' };
      case 'HIGH': return { bg: '#fff3e0', color: '#e65100', border: '#ffb74d' };
      case 'MEDIUM': return { bg: '#fffde7', color: '#f57f17', border: '#ffee58' };
      case 'LOW': return { bg: '#e8f5e9', color: '#2e7d32', border: '#81c784' };
      default: return { bg: '#f5f5f5', color: '#616161', border: '#e0e0e0' };
    }
  };

  const getStatusColor = (status) => {
    switch ((status || '').toUpperCase()) {
      case 'NEW': return 'error';
      case 'SENT': return 'warning';
      case 'DELIVERED': return 'info';
      case 'ACKNOWLEDGED': return 'secondary';
      case 'CLOSED': return 'success';
      case 'ESCALATED': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1600, margin: '0 auto' }}>
      {/* Header Bar */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<MdArrowBack />}
            onClick={() => navigate('/monitoring')}
            size="small"
          >
            Back to Station
          </Button>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1a237e' }}>
              Clinical Alert History & Audit Trail
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Historical record of all clinical alerts, status transitions, and clinician responses
            </Typography>
          </Box>
        </Box>
      </Box>

      {error && <MuiAlert severity="error" sx={{ mb: 3 }}>{error}</MuiAlert>}

      {/* Filter and Search Bar Card */}
      <Card sx={{ p: 2.5, mb: 3, borderRadius: 3, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search Patient ID, Condition, Message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <MdSearch style={{ marginRight: 8, color: '#666' }} />,
              }}
            />
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Severities</MenuItem>
              <MenuItem value="CRITICAL">CRITICAL</MenuItem>
              <MenuItem value="HIGH">HIGH</MenuItem>
              <MenuItem value="MEDIUM">MEDIUM</MenuItem>
              <MenuItem value="LOW">LOW</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={6} sm={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Statuses</MenuItem>
              <MenuItem value="NEW">NEW</MenuItem>
              <MenuItem value="SENT">SENT</MenuItem>
              <MenuItem value="DELIVERED">DELIVERED</MenuItem>
              <MenuItem value="ACKNOWLEDGED">ACKNOWLEDGED</MenuItem>
              <MenuItem value="CLOSED">CLOSED</MenuItem>
              <MenuItem value="ESCALATED">ESCALATED</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => {
                setSearch('');
                setSeverityFilter('ALL');
                setStatusFilter('ALL');
              }}
            >
              Reset Filters
            </Button>
          </Grid>
        </Grid>
      </Card>

      {/* Alert History Table */}
      <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
        <TableContainer component={Paper} elevation={0}>
          <Table sx={{ minWidth: 1000 }}>
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Alert ID</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Patient</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Condition</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Message</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Confidence</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Detected At</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={30} />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Loading alert history...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredAlerts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">No matching alerts found in history.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAlerts
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((alert) => {
                    const sevStyle = getSeverityColor(alert.severity);
                    return (
                      <TableRow key={alert.alertId} hover>
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: 12 }}>
                          {alert.alertId ? alert.alertId.substring(0, 8) + '...' : '—'}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>{alert.patientId}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#1a237e' }}>{alert.condition}</TableCell>
                        <TableCell>
                          <Chip
                            label={alert.severity}
                            size="small"
                            sx={{
                              bgcolor: sevStyle.bg,
                              color: sevStyle.color,
                              border: `1px solid ${sevStyle.border}`,
                              fontWeight: 800,
                              fontSize: 11,
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {alert.message}
                        </TableCell>
                        <TableCell>{alert.confidence ? `${alert.confidence}%` : '—'}</TableCell>
                        <TableCell sx={{ fontSize: 12, color: 'text.secondary' }}>
                          {alert.detectedAt ? new Date(alert.detectedAt).toLocaleString() : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Chip label={alert.status} color={getStatusColor(alert.status)} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => {
                              setSelectedAlert(alert);
                              setDetailsOpen(true);
                            }}
                          >
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredAlerts.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

      {/* Alert Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        {selectedAlert && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Alert Audit Details: {selectedAlert.condition}
              </Typography>
              <IconButton onClick={() => setDetailsOpen(false)} size="small">
                <MdClose />
              </IconButton>
            </DialogTitle>
            <Divider />
            <DialogContent>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Alert ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedAlert.alertId}</Typography>
                </Grid>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Patient ID</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{selectedAlert.patientId}</Typography>
                </Grid>
                <Grid item xs={6} sm={4}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <Chip label={selectedAlert.status} color={getStatusColor(selectedAlert.status)} size="small" />
                  </Box>
                </Grid>
              </Grid>
              <MuiAlert severity="warning" sx={{ mb: 2 }}>
                {selectedAlert.message}
              </MuiAlert>
              {/* Audit Timestamps */}
              <Box sx={{ bgcolor: '#f8fafc', p: 2, borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 700 }}>
                  Audit Metadata
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">Acknowledged By</Typography>
                    <Typography variant="body2">
                      {selectedAlert.acknowledgedBy ? `${selectedAlert.acknowledgedBy} (${new Date(selectedAlert.acknowledgedAt).toLocaleString()})` : 'None'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">Resolved By</Typography>
                    <Typography variant="body2">
                      {selectedAlert.resolvedBy ? `${selectedAlert.resolvedBy} (${new Date(selectedAlert.resolvedAt).toLocaleString()})` : 'None'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="caption" color="text.secondary">Escalated By</Typography>
                    <Typography variant="body2">
                      {selectedAlert.escalatedBy ? `${selectedAlert.escalatedBy} (${new Date(selectedAlert.escalatedAt).toLocaleString()})` : 'None'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button onClick={() => setDetailsOpen(false)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
