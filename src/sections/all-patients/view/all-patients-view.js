import { useEffect, useMemo, useState } from 'react';
// @mui
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
// components
import { useSettingsContext } from 'src/components/settings';
import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
// hooks
import { useAuthContext } from 'src/auth/hooks';
import { useNavigate } from 'react-router-dom';
import { paths } from 'src/routes/paths';
import { useSnackbar } from 'notistack';
// api
import { generatePatientSessionToken, useGetMyApprovals } from 'src/api/patients';

// ----------------------------------------------------------------------

function getMostRecentClaimDate(patient) {
  const values = [patient?.updatedAt, patient?.createdAt]
    .filter(Boolean)
    .map((value) => new Date(value))
    .filter((date) => !Number.isNaN(date.getTime()));

  if (!values.length) return '—';
  return values.sort((a, b) => b.getTime() - a.getTime())[0].toLocaleDateString();
}

export default function AllPatientsView() {
  const settings = useSettingsContext();
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim().toLowerCase());
      setPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { pendingPatients, approvedPatients, rejectedPatients, loading, error } = useGetMyApprovals(
    user?.permissions || []
  );

  const tableData = useMemo(() => {
    const all = [...(pendingPatients || []), ...(approvedPatients || []), ...(rejectedPatients || [])];

    const byId = new Map();
    all.forEach((item) => {
      // Group by patient identity (not claim identity) so one patient appears only once.
      const patientKey = item?.patientId || item?.insuredId || item?.policyNumber || item?._id;
      if (patientKey) byId.set(patientKey, item);
    });

    return Array.from(byId.values()).map((item) => ({
      id: item?.patientId || item?._id,
      insuredId: item.insuredId || '—',
      policyNumber: item.policyNumber || '—',
      fullName: item.fullName || '—',
      contactNumber: item.contactNumber || '—',
      insuranceType: item.insuranceType || '—',
    }));
  }, [pendingPatients, approvedPatients, rejectedPatients]);

  const filteredData = useMemo(() => {
    if (!search) return tableData;
    return tableData.filter(
      (row) =>
        row.fullName.toLowerCase().includes(search) ||
        row.insuredId.toLowerCase().includes(search) ||
        row.policyNumber.toLowerCase().includes(search)
    );
  }, [tableData, search]);

  const pagedData = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredData.slice(start, start + rowsPerPage);
  }, [filteredData, page, rowsPerPage]);

  const handleEditPatient = async (patientId) => {
    try {
      const res = await generatePatientSessionToken(patientId);
      const token = res?.patientToken;

      if (!token) {
        enqueueSnackbar('Failed to create patient session', { variant: 'error' });
        return;
      }

      sessionStorage.setItem('patientToken', token);
      navigate(paths.dashboard.claim.documentCollection);
    } catch (error) {
      const message =
        typeof error === 'string'
          ? error
          : error?.error?.message || error?.message || 'Unable to open selected patient';
      enqueueSnackbar(message, { variant: 'error' });
    }
  };

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h3">All Patients</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Search and review all patient records
          </Typography>
        </Box>

        <Card>
          <Stack spacing={2.5} sx={{ p: 3 }}>
            <TextField
              fullWidth
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by patient name, insured ID, or policy number"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" width={20} />
                  </InputAdornment>
                ),
              }}
            />

            {error && (
              <Alert severity="error">
                {typeof error === 'string'
                  ? error
                  : error?.error?.message || error?.message || 'Failed to load patients'}
              </Alert>
            )}

            <TableContainer sx={{ overflow: 'unset' }}>
              <Scrollbar>
                <Table sx={{ minWidth: 1000 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Patient Name</TableCell>
                      <TableCell>Insured ID</TableCell>
                      <TableCell>Policy Number</TableCell>
                      <TableCell>Contact Number</TableCell>
                      <TableCell>Insurance Type</TableCell>
                      <TableCell align="center">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
                            <CircularProgress size={28} />
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : pagedData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                          No patients found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      pagedData.map((row) => (
                        <TableRow key={row.id} hover>
                          <TableCell>{row.fullName}</TableCell>
                          <TableCell>{row.insuredId}</TableCell>
                          <TableCell>{row.policyNumber}</TableCell>
                          <TableCell>{row.contactNumber}</TableCell>
                          <TableCell>{row.insuranceType}</TableCell>
                          <TableCell align="center">
                            <Tooltip title="Edit patient">
                              <IconButton
                                color="primary"
                                  onClick={() => handleEditPatient(row.id)}
                                aria-label={`Edit ${row.fullName}`}
                              >
                                <Iconify icon="eva:edit-2-outline" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Scrollbar>
            </TableContainer>

            <TablePagination
              component="div"
              count={filteredData.length}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[10, 20, 50]}
            />
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
}
