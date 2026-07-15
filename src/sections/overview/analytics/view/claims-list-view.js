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
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
// components
import { useSettingsContext } from 'src/components/settings';
import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
// api
import { useGetClaimsList } from 'src/api/claims';
// utils
import { fNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

function getStatusColor(status) {
  const key = String(status || '').toLowerCase();
  if (key === 'approved') return 'success';
  if (key === 'rejected') return 'error';
  if (key === 'pending') return 'warning';
  return 'default';
}

function getTypeColor(type) {
  const key = String(type || '')
    .split(',')[0]
    .trim();
  if (key === 'OPD') return 'info';
  if (key === 'PA') return 'warning';
  if (key === 'IPD') return 'primary';
  return 'default';
}

function getShortTypeLabel(type) {
  const raw = String(type || '');
  if (!raw) return 'N/A';

  const codes = [];

  // Collect explicit codes in brackets, e.g. "(IPD), (OPD), (PA)".
  const bracketCodes = raw.match(/\((IPD|OPD|PA)\)/gi) || [];
  bracketCodes.forEach((c) => {
    const code = c.replace(/[()]/g, '').toUpperCase();
    if (!codes.includes(code)) codes.push(code);
  });

  // Fallback keyword mapping for plain text values (including comma-separated long labels).
  const v = raw.toLowerCase();
  if (
    (v.includes('ipd') || v.includes('hospitalisation') || v.includes('hospitalization')) &&
    !codes.includes('IPD')
  ) {
    codes.push('IPD');
  }
  if ((v.includes('opd') || v.includes('outpatient')) && !codes.includes('OPD')) {
    codes.push('OPD');
  }
  if ((v.includes('pa') || v.includes('personal accident')) && !codes.includes('PA')) {
    codes.push('PA');
  }

  if (codes.length > 0) return [...new Set(codes)].join(', ');

  return raw;
}

export default function ClaimsListView() {
  const settings = useSettingsContext();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(0);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { items, pagination, loading, error } = useGetClaimsList({
    page: page + 1,
    limit: rowsPerPage,
    search,
  });

  const tableData = useMemo(
    () =>
      (items || []).map((item) => ({
        id: item._id,
        claimId: item.claimId || '—',
        patientName: item.fullName || '—',
        type: getShortTypeLabel(item.insuranceType),
        amount: item.claimAmountTotal || item.approvedAmount || item.coverageLimit || '—',
        status: item.approvalStatus || 'pending',
        currentStage: item.currentStage || '—',
      })),
    [items]
  );

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h3">All Claims</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Search and review all claims with server-side pagination
          </Typography>
        </Box>

        <Card>
          <Stack spacing={2.5} sx={{ p: 3 }}>
            <TextField
              fullWidth
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by Claim ID, patient name, insured ID, or policy number"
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
                  : error?.error?.message || error?.message || 'Failed to load claims'}
              </Alert>
            )}

            <TableContainer sx={{ overflow: 'unset' }}>
              <Scrollbar>
                <Table sx={{ minWidth: 900 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Claim ID</TableCell>
                      <TableCell>Patient Name</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell align="right">Amount (LAK)</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Current Stage</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
                            <CircularProgress size={28} />
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : tableData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                          No claims found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      tableData.map((row) => (
                        <TableRow key={row.id} hover>
                          <TableCell>{row.claimId}</TableCell>
                          <TableCell>{row.patientName}</TableCell>
                          <TableCell>
                            <Chip label={row.type} size="small" color={getTypeColor(row.type)} />
                          </TableCell>
                          <TableCell align="right">{fNumber(row.amount)}</TableCell>
                          <TableCell>
                            <Chip
                              label={row.status}
                              size="small"
                              color={getStatusColor(row.status)}
                            />
                          </TableCell>
                          <TableCell>{row.currentStage}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Scrollbar>
            </TableContainer>

            <TablePagination
              component="div"
              count={pagination?.total || 0}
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
