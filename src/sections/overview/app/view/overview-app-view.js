// React
import { useState, useMemo } from 'react';
// @mui
import { useTheme } from '@mui/material/styles';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
// api
import { useGetMyApprovals, useGetPatient, approvePatient, rejectPatient } from 'src/api/patients';
// hooks
import { useAuthContext } from 'src/auth/hooks';
// components
import { useSettingsContext } from 'src/components/settings';
// assets
import { SeoIllustration } from 'src/assets/illustrations';
// components
import Iconify from 'src/components/iconify';
// sections
import { OverviewAnalyticsView } from 'src/sections/overview/analytics/view';
//
import AppWelcome from '../app-welcome';
import ApprovalQueueTable from './approval-queue-table';
import PatientDetailsDialog from './patient-details-dialog';
import ApprovalRejectModal from '../../../approval-workflow/approval-reject-modal';

// ----------------------------------------------------------------------

export default function OverviewAppView() {
  const { user } = useAuthContext();
  const isAdmin = user?.permissions?.includes('admin');
  const settings = useSettingsContext();
  const [filterName, setFilterName] = useState('');

  const [currentTab, setCurrentTab] = useState('pending');

  // SWR hook — auto-fetches and revalidates pending, approved, and rejected claims
  const { pendingPatients, approvedPatients, rejectedPatients, loading, mutate } =
    useGetMyApprovals(user?.permissions || []);

  // Map raw patient items to table shape
  const mapClaim = (item, statusForce) => {
    const fromStoredTotal = Number(item.claimAmountTotal ?? item.approvedAmount);
    const lines = Array.isArray(item.policyCoverageLines) ? item.policyCoverageLines : [];
    const sumFromLines = lines.reduce((sum, line) => sum + (Number(line?.invoiceAmount) || 0), 0);
    const claimAmount =
      (Number.isFinite(fromStoredTotal) && fromStoredTotal > 0 && fromStoredTotal) ||
      (sumFromLines > 0 && sumFromLines) ||
      item.coverageLimit ||
      0;

    return {
      id: item._id,
      patientId: item.patientId,
      claimId: item.claimId || (item.policyNumber ? `POL-${item.policyNumber}` : 'CLM-UNKNOWN'),
      patientName: item.fullName,
      amount: claimAmount,
      status: statusForce || item.approvalStatus || 'pending',
    };
  };

  const allClaims = useMemo(
    () => ({
      pending: (pendingPatients || []).map((item) => mapClaim(item, 'pending')),
      approved: (approvedPatients || []).map((item) => mapClaim(item, 'approved')),
      rejected: (rejectedPatients || []).map((item) => mapClaim(item, 'rejected')),
    }),
    [pendingPatients, approvedPatients, rejectedPatients]
  );

  const activeClaims = allClaims[currentTab] || [];

  // For the dialog: track selected patient ID and fetch its details via SWR
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [openView, setOpenView] = useState(false);
  const [openClaims, setOpenClaims] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);

  const { patient: viewPatient, claims: patientClaims } = useGetPatient(selectedPatientId);

  const handleApprove = async (id) => {
    try {
      // Optimistic UI update
      const patientData = pendingPatients?.find((p) => p._id === id);
      if (patientData) {
        const approvedPatient = { ...patientData, approvalStatus: 'approved' };
        mutate((currentData) => {
          if (!currentData) return currentData;
          return {
            ...currentData,
            pending: currentData.pending.filter((p) => p._id !== id),
            approved: [approvedPatient, ...(currentData.approved || [])],
          };
        }, false);
      }

      await approvePatient(id);
      mutate(); // Revalidate with server after success

      if (openView && viewPatient?._id === id) {
        handleCloseView();
      }
    } catch (e) {
      console.error('Approve failed', e);
      mutate(); // Rollback on error
    }
  };

  const handleReject = async (id, payload = {}) => {
    try {
      const comments = payload.reason
        ? `Reason: ${payload.reason}\nNotes: ${payload.notes || '-'}`
        : 'Rejected';

      // Optimistic UI update
      const patientData = pendingPatients?.find((p) => p._id === id);
      if (patientData) {
        const rejectedPatient = { ...patientData, approvalStatus: 'rejected' };
        mutate((currentData) => {
          if (!currentData) return currentData;
          return {
            ...currentData,
            pending: currentData.pending.filter((p) => p._id !== id),
            rejected: [rejectedPatient, ...(currentData.rejected || [])],
          };
        }, false);
      }

      await rejectPatient(id, {
        reason: payload.reason || '-',
        notes: payload.notes || '-',
        comments,
      });
      mutate(); // Revalidate with server after success

      if (openView && viewPatient?._id === id) {
        handleCloseView();
      }
    } catch (e) {
      console.error('Reject failed', e);
      mutate(); // Rollback on error
    }
  };

  const handleView = (id) => {
    setSelectedPatientId(id);
    setOpenView(true);
  };

  const handleViewClaims = (patientId) => {
    if (!patientId) return;
    setSelectedPatientId(patientId);
    setOpenClaims(true);
  };

  const handleRequestReject = (id) => {
    const target = pendingPatients?.find((p) => p._id === id);
    setRejectTarget({
      id,
      patientName: target?.fullName || 'this patient',
    });
  };

  const handleCloseRejectDialog = () => {
    setRejectTarget(null);
  };

  const handleConfirmReject = async (formData) => {
    if (!rejectTarget?.id) return;
    const targetId = rejectTarget.id;
    handleCloseRejectDialog();
    await handleReject(targetId, formData);
  };

  const handleCloseView = () => {
    setOpenView(false);
    setSelectedPatientId(null);
  };

  const handleCloseClaims = () => {
    setOpenClaims(false);
    setSelectedPatientId(null);
  };

  const handleFilterName = (event) => {
    setFilterName(event.target.value);
  };

  const dataFiltered = useMemo(
    () =>
      activeClaims.filter(
        (item) =>
          (item.claimId && item.claimId.toLowerCase().includes(filterName.toLowerCase())) ||
          (item.patientName && item.patientName.toLowerCase().includes(filterName.toLowerCase()))
      ),
    [activeClaims, filterName]
  );

  if (isAdmin) {
    return <OverviewAnalyticsView />;
  }

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Grid container spacing={3}>
        <Grid xs={12}>
          <AppWelcome
            title={`Welcome back, ${user?.displayName}`}
            description={
              activeClaims.length > 0
                ? `You have ${activeClaims.length} claims in this category.`
                : 'No claims found.'
            }
            img={<SeoIllustration />}
          />
        </Grid>
        <Grid xs={12}>
          <Box sx={{ mb: 3 }}>
            <Tabs
              value={currentTab}
              onChange={(e, val) => setCurrentTab(val)}
              sx={{
                bgcolor: 'background.paper',
                borderRadius: 1,
              }}
            >
              <Tab label="Pending" value="pending" />
              <Tab label="Approved" value="approved" />
              <Tab label="Rejected" value="rejected" />
            </Tabs>
          </Box>
          {dataFiltered.length === 0 ? (
            <Box
              sx={{
                p: 6,
                textAlign: 'center',
                bgcolor: 'background.paper',
                borderRadius: 2,
                border: '2px dashed',
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Iconify
                icon="eva:inbox-outline"
                width={64}
                height={64}
                sx={{ color: 'text.disabled', mb: 2 }}
              />
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                No {currentTab} claims found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                There are currently no {currentTab} claims to display.
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Check back later
              </Typography>
            </Box>
          ) : (
            <ApprovalQueueTable
              title={
                currentTab === 'pending'
                  ? 'Claims to Approve'
                  : currentTab === 'approved'
                  ? 'Approved Claims'
                  : 'Rejected Claims'
              }
              tableLabels={[
                { id: 'claimId', label: 'Claim ID' },
                { id: 'patientName', label: 'Patient Name' },
                { id: 'amount', label: 'Amount' },
                { id: 'status', label: 'Status' },
                { id: '' },
              ]}
              tableData={dataFiltered}
              filterName={filterName}
              onFilterName={handleFilterName}
              onApprove={handleApprove}
              onReject={handleRequestReject}
              onView={handleView}
              onViewClaims={handleViewClaims}
            />
          )}
        </Grid>
      </Grid>

      <PatientDetailsDialog open={openView} onClose={handleCloseView} patient={viewPatient} />
      <Dialog open={openClaims} onClose={handleCloseClaims} fullWidth maxWidth="md">
        <DialogTitle>All Claims for {viewPatient?.fullName || 'Patient'}</DialogTitle>
        <DialogContent>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Claim ID</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Stage</TableCell>
                <TableCell>Created</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(patientClaims || []).map((c) => (
                <TableRow key={c._id}>
                  <TableCell>{c.claimId || c._id}</TableCell>
                  <TableCell>{c.approvalStatus || '-'}</TableCell>
                  <TableCell>{c.currentStage || '-'}</TableCell>
                  <TableCell>
                    {c.createdAt ? new Date(c.createdAt).toLocaleString() : '-'}
                  </TableCell>
                </TableRow>
              ))}
              {(!patientClaims || patientClaims.length === 0) && (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    No claims found for this patient
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseClaims}>Close</Button>
        </DialogActions>
      </Dialog>

      <ApprovalRejectModal
        open={Boolean(rejectTarget)}
        onClose={handleCloseRejectDialog}
        onConfirm={handleConfirmReject}
      />
    </Container>
  );
}
