import { useMemo, useState } from 'react';
import LoadingButton from '@mui/lab/LoadingButton';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import { useSnackbar } from 'src/components/snackbar';
import Scrollbar from 'src/components/scrollbar';
import { useSettingsContext } from 'src/components/settings';
import {
  createClaimReceipt,
  getClaimReceiptDetails,
  useGetClaimReceipts,
  useGetEligibleReceiptClaims,
} from 'src/api/claims';
import { fNumber } from 'src/utils/format-number';
import CfoReceiptPrint from '../cfo-receipt-print';

// ----------------------------------------------------------------------

export default function CfoReceiptsView() {
  const settings = useSettingsContext();
  const { enqueueSnackbar } = useSnackbar();

  const [hospitalFilter, setHospitalFilter] = useState('all');
  const [hospitalSort, setHospitalSort] = useState('asc');
  const [submitting, setSubmitting] = useState(false);
  const [loadingReceiptId, setLoadingReceiptId] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [openPrint, setOpenPrint] = useState(false);
  const [printReceipt, setPrintReceipt] = useState(null);

  const { items: eligibleClaims, loading: eligibleLoading, error: eligibleError, mutate: mutateEligible } =
    useGetEligibleReceiptClaims();
  const { items: receipts, loading: receiptsLoading, error: receiptsError, mutate: mutateReceipts } =
    useGetClaimReceipts();

  const hospitalOptions = useMemo(
    () => [...new Set((eligibleClaims || []).map((c) => c.hospitalName || 'Unknown Hospital'))].sort(),
    [eligibleClaims]
  );

  const visibleEligibleClaims = useMemo(() => {
    const filtered =
      hospitalFilter === 'all'
        ? eligibleClaims
        : eligibleClaims.filter((c) => (c.hospitalName || 'Unknown Hospital') === hospitalFilter);

    return [...filtered].sort((a, b) => {
      const ha = String(a.hospitalName || 'Unknown Hospital');
      const hb = String(b.hospitalName || 'Unknown Hospital');
      return hospitalSort === 'asc' ? ha.localeCompare(hb) : hb.localeCompare(ha);
    });
  }, [eligibleClaims, hospitalFilter, hospitalSort]);

  const selectedClaims = useMemo(
    () => eligibleClaims.filter((item) => selectedIds.includes(item._id)),
    [eligibleClaims, selectedIds]
  );

  const selectedHospitalNames = useMemo(
    () => [...new Set(selectedClaims.map((c) => c.hospitalName).filter(Boolean))],
    [selectedClaims]
  );

  const canCreateReceipt = selectedClaims.length > 0 && selectedHospitalNames.length <= 1;
  const selectedTotal = selectedClaims.reduce((sum, c) => sum + Number(c.payableAmount || 0), 0);

  const handleSelectClaim = (claimId, checked) => {
    setSelectedIds((prev) => {
      if (checked) return [...new Set([...prev, claimId])];
      return prev.filter((id) => id !== claimId);
    });
  };

  const handleSelectAll = (checked) => {
    if (!checked) {
      setSelectedIds([]);
      return;
    }
    setSelectedIds((prev) => [...new Set([...prev, ...visibleEligibleClaims.map((c) => c._id)])]);
  };

  const handleCreateReceipt = async () => {
    if (!canCreateReceipt) return;
    try {
      setSubmitting(true);
      const payload = {
        claimIds: selectedClaims.map((c) => c._id),
      };
      const result = await createClaimReceipt(payload);
      enqueueSnackbar(result?.message || 'Receipt created successfully');
      setSelectedIds([]);
      await Promise.all([mutateEligible(), mutateReceipts()]);
    } catch (error) {
      enqueueSnackbar(error?.error?.message || error?.message || 'Failed to create receipt', {
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReceipt = async (receiptId) => {
    try {
      setLoadingReceiptId(receiptId);
      const details = await getClaimReceiptDetails(receiptId);
      setPrintReceipt(details || null);
      setOpenPrint(true);
    } catch (error) {
      enqueueSnackbar(error?.error?.message || error?.message || 'Failed to load receipt details', {
        variant: 'error',
      });
    } finally {
      setLoadingReceiptId('');
    }
  };

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h3">CFO Payment Receipts</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Create hospital-wise payment receipts from approved claims and track receipted claims.
          </Typography>
        </Box>

        <Card sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
              <TextField
                select
                label="Hospital filter"
                value={hospitalFilter}
                onChange={(e) => setHospitalFilter(e.target.value)}
                sx={{ minWidth: { md: 280 } }}
                SelectProps={{ native: true }}
              >
                <option value="all">All Hospitals</option>
                {hospitalOptions.map((hospital) => (
                  <option key={hospital} value={hospital}>
                    {hospital}
                  </option>
                ))}
              </TextField>
              <TextField
                select
                label="Sort by hospital"
                value={hospitalSort}
                onChange={(e) => setHospitalSort(e.target.value)}
                sx={{ minWidth: { md: 220 } }}
                SelectProps={{ native: true }}
              >
                <option value="asc">A to Z</option>
                <option value="desc">Z to A</option>
              </TextField>
              {/* <Button variant="outlined" onClick={() => mutateEligible()}>
                Refresh Eligible
              </Button> */}
              <LoadingButton
                variant="contained"
                loading={submitting}
                disabled={!canCreateReceipt}
                onClick={handleCreateReceipt}
              >
                Create Receipt ({selectedClaims.length})
              </LoadingButton>
            </Stack>

            {selectedHospitalNames.length > 1 && (
              <Alert severity="warning">
                Selected claims include multiple hospitals. Please select claims from only one hospital.
              </Alert>
            )}

            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Selected total payable: <strong>{fNumber(selectedTotal)} LAK</strong>
            </Typography>

            {eligibleError && (
              <Alert severity="error">
                {eligibleError?.error?.message || eligibleError?.message || 'Failed to load eligible claims'}
              </Alert>
            )}

            <TableContainer>
              <Scrollbar>
                <Table sx={{ minWidth: 1000 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={
                            visibleEligibleClaims.length > 0 &&
                            visibleEligibleClaims.every((row) => selectedIds.includes(row._id))
                          }
                          indeterminate={
                            visibleEligibleClaims.some((row) => selectedIds.includes(row._id)) &&
                            !visibleEligibleClaims.every((row) => selectedIds.includes(row._id))
                          }
                          onChange={(e) => handleSelectAll(e.target.checked)}
                        />
                      </TableCell>
                      <TableCell>Claim ID</TableCell>
                      <TableCell>Patient Name</TableCell>
                      <TableCell>Insured ID</TableCell>
                      <TableCell>Hospital</TableCell>
                      <TableCell align="right">Payable (LAK)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {eligibleLoading ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
                            <CircularProgress size={28} />
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : visibleEligibleClaims.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                          No eligible approved claims available.
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleEligibleClaims.map((row) => (
                        <TableRow key={row._id} hover>
                          <TableCell padding="checkbox">
                            <Checkbox
                              checked={selectedIds.includes(row._id)}
                              onChange={(e) => handleSelectClaim(row._id, e.target.checked)}
                            />
                          </TableCell>
                          <TableCell>{row.claimId || '-'}</TableCell>
                          <TableCell>{row.patientName || '-'}</TableCell>
                          <TableCell>{row.insuredId || '-'}</TableCell>
                          <TableCell>
                            <Chip label={row.hospitalName || 'Unknown Hospital'} size="small" color="info" />
                          </TableCell>
                          <TableCell align="right">{fNumber(row.payableAmount || 0)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Scrollbar>
            </TableContainer>
          </Stack>
        </Card>

        <Card sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography variant="h5">Created Payment Receipts</Typography>
            {receiptsError && (
              <Alert severity="error">
                {receiptsError?.error?.message || receiptsError?.message || 'Failed to load receipts'}
              </Alert>
            )}

            <TableContainer>
              <Scrollbar>
                <Table sx={{ minWidth: 1000 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell>Receipt Number</TableCell>
                      <TableCell>Hospital</TableCell>
                      <TableCell>Claims</TableCell>
                      <TableCell align="right">Total Payable (LAK)</TableCell>
                      <TableCell>Created At</TableCell>
                      <TableCell align="right">Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {receiptsLoading ? (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
                            <CircularProgress size={28} />
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : receipts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                          No payment receipts created yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      receipts.map((row) => (
                        <TableRow key={row._id} hover>
                          <TableCell>{row.receiptNumber}</TableCell>
                          <TableCell>{row.hospitalName}</TableCell>
                          <TableCell>{row.claimCount}</TableCell>
                          <TableCell align="right">{fNumber(row.totalPayableAmount || 0)}</TableCell>
                          <TableCell>
                            {row.createdAt ? new Date(row.createdAt).toLocaleString() : '-'}
                          </TableCell>
                          <TableCell align="right">
                            <LoadingButton
                              size="small"
                              variant="outlined"
                              loading={loadingReceiptId === row._id}
                              onClick={() => handleDownloadReceipt(row._id)}
                            >
                              Download Receipt
                            </LoadingButton>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Scrollbar>
            </TableContainer>
          </Stack>
        </Card>
      </Stack>

      <CfoReceiptPrint
        open={openPrint}
        onClose={() => {
          setOpenPrint(false);
          setPrintReceipt(null);
        }}
        receipt={printReceipt}
      />
    </Container>
  );
}
