import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, IconButton, Pagination, Stack, Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@mui/material';
import { MdAdd, MdDelete, MdEdit, MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorState from '../components/ErrorState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import SearchField from '../components/SearchField.jsx';
import { patientService } from '../services/patientService.js';
import { calculateAge, formatDate, fullName } from '../utils/formatters.js';

const pageSize = 8;

export default function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const loadPatients = async () => {
    setLoading(true);
    setError('');
    try {
      setPatients(await patientService.list());
    } catch (err) {
      setError(err.message || 'Unable to load patients.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter((patient) => [patient.patientId, patient.firstName, patient.lastName, patient.email, patient.phone]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(term)));
  }, [patients, search]);

  const pageCount = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const visiblePatients = filteredPatients.slice((page - 1) * pageSize, page * pageSize);

  if (loading) return <LoadingState label="Loading patients" />;
  if (error) return <ErrorState message={error} onRetry={loadPatients} />;

  return (
    <Box>
      <PageHeader
        title="Patient List"
        subtitle="Search, view, and maintain patient records through Gateway APIs"
        action={{ label: 'Create Patient', startIcon: <MdAdd />, onClick: () => navigate('/patients/new') }}
      />
      <Card>
        <CardContent>
          <SearchField value={search} onChange={(value) => { setSearch(value); setPage(1); }} placeholder="Search by patient ID, name, email, or phone" />
          {visiblePatients.length === 0 ? (
            <EmptyState title="No patients found" message="Create a patient or adjust your search." />
          ) : (
            <Box sx={{ overflowX: 'auto', mt: 2 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Patient</TableCell>
                    <TableCell>Patient ID</TableCell>
                    <TableCell>Gender</TableCell>
                    <TableCell>Age</TableCell>
                    <TableCell>Contact</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visiblePatients.map((patient) => (
                    <TableRow key={patient.id || patient.patientId} hover>
                      <TableCell><Typography fontWeight={700}>{fullName(patient)}</Typography><Typography variant="caption" color="text.secondary">{patient.address || 'No address'}</Typography></TableCell>
                      <TableCell><Chip label={patient.patientId} size="small" /></TableCell>
                      <TableCell>{patient.gender || 'Not available'}</TableCell>
                      <TableCell>{calculateAge(patient.dob)}</TableCell>
                      <TableCell>{patient.email || patient.phone || 'Not available'}</TableCell>
                      <TableCell>{formatDate(patient.createdAt)}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="View patient"><IconButton onClick={() => navigate(`/patients/${patient.patientId}`)}><MdVisibility /></IconButton></Tooltip>
                        <Tooltip title="Edit patient"><IconButton onClick={() => navigate(`/patients/${patient.patientId}/edit`)}><MdEdit /></IconButton></Tooltip>
                        <Tooltip title="Backend delete API is not available"><span><IconButton disabled onClick={() => setDeleteDialogOpen(true)}><MdDelete /></IconButton></span></Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', mt: 2 }}>
            <Typography color="text.secondary" variant="body2">Showing {visiblePatients.length} of {filteredPatients.length} patients</Typography>
            <Pagination count={pageCount} page={page} onChange={(_, value) => setPage(value)} color="primary" />
          </Stack>
        </CardContent>
      </Card>
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete patient unavailable"
        message="The current backend does not expose a DELETE /api/patients/{patientId} endpoint, so the frontend does not send a delete request."
        confirmLabel="Unavailable"
        disabled
        onClose={() => setDeleteDialogOpen(false)}
      />
    </Box>
  );
}