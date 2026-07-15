// @mui
import Grid from '@mui/material/Unstable_Grid2';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { useMemo } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// components
import { useSettingsContext } from 'src/components/settings';
import Iconify from 'src/components/iconify';
import { paths } from 'src/routes/paths';
// api
import { useGetDashboardOverview } from 'src/api/dashboard';
import { useGetPatient } from 'src/api/patients';
//
import AnalyticsClaimWidgetSummary from '../analytics-claim-widget-summary';
import AnalyticsRecentClaims from '../analytics-recent-claims';
import PatientDetailsDialog from '../../app/view/patient-details-dialog';

// ----------------------------------------------------------------------

export default function OverviewAnalyticsView() {
  const settings = useSettingsContext();
  const navigate = useNavigate();
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedDetailId, setSelectedDetailId] = useState(null);
  const [openClaims, setOpenClaims] = useState(false);
  const [openView, setOpenView] = useState(false);

  const { overview, overviewLoading, overviewError } = useGetDashboardOverview();
  const { patient: selectedPatient, claims: patientClaims } = useGetPatient(selectedPatientId);
  const { patient: selectedDetailPatient } = useGetPatient(selectedDetailId);

  const metricsByKey = useMemo(() => {
    const arr = overview?.metrics;
    if (!Array.isArray(arr)) return {};
    return arr.reduce((acc, item) => {
      if (item && item.key) acc[item.key] = item;
      return acc;
    }, {});
  }, [overview]);

  const metric = (key, fallbackTotal, fallbackPercent) => ({
    total: Number(metricsByKey?.[key]?.total ?? fallbackTotal),
    percent: Number(metricsByKey?.[key]?.percent ?? fallbackPercent),
  });

  const totalClaims = metric('totalClaims', 0, 0);
  const pendingApprovals = metric('pendingApprovals', 0, 0);
  const claimsInReview = metric('claimsInReview', 0, 0);
  const highValueEscalations = metric('highValueEscalations', 0, 0);

  const recentClaimsData = Array.isArray(overview?.recentClaims)
    ? overview.recentClaims.slice(0, 5)
    : [];

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={0.75} sx={{ mb: { xs: 3, md: 5 } }}>
        <Typography variant="h3">Dashboard</Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Welcome back! Here's your claim management overview.
        </Typography>
      </Stack>

      {overviewError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {typeof overviewError === 'string'
            ? overviewError
            : overviewError?.error?.message || overviewError?.message || 'Could not load dashboard data.'}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Metric Cards */}
        <Grid xs={12} sm={6} md={3}>
          {overviewLoading ? (
            <Skeleton variant="rounded" height={140} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsClaimWidgetSummary
              title="Total Claims"
              total={totalClaims.total}
              percent={totalClaims.percent}
              icon={<Iconify icon="solar:document-bold-duotone" width={24} height={24} />}
              color="primary"
            />
          )}
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          {overviewLoading ? (
            <Skeleton variant="rounded" height={140} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsClaimWidgetSummary
              title="Pending Approvals"
              total={pendingApprovals.total}
              percent={pendingApprovals.percent}
              icon={<Iconify icon="solar:clock-circle-bold-duotone" width={24} height={24} />}
              color="warning"
            />
          )}
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          {overviewLoading ? (
            <Skeleton variant="rounded" height={140} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsClaimWidgetSummary
              title="Claims in Review"
              total={claimsInReview.total}
              percent={claimsInReview.percent}
              icon={<Iconify icon="solar:graph-up-bold-duotone" width={24} height={24} />}
              color="success"
            />
          )}
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          {overviewLoading ? (
            <Skeleton variant="rounded" height={140} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsClaimWidgetSummary
              title="High-Value Escalations"
              total={highValueEscalations.total}
              percent={highValueEscalations.percent}
              icon={<Iconify icon="solar:danger-triangle-bold-duotone" width={24} height={24} />}
              color="error"
            />
          )}
        </Grid>

        {/* Recent Claims Table */}
        <Grid xs={12}>
          {overviewLoading ? (
            <Skeleton variant="rounded" height={360} sx={{ borderRadius: 2 }} />
          ) : (
            <AnalyticsRecentClaims
              title="Recent Claims"
              subheader="Latest claim submissions and updates"
              tableData={recentClaimsData}
              onViewAll={() => navigate(paths.dashboard.claim.claims)}
              onViewClaims={(patientId) => {
                if (!patientId) return;
                setSelectedPatientId(patientId);
                setOpenClaims(true);
              }}
              onViewClaimDetails={(claim) => {
                const detailId = claim?._id || claim?.id || claim?.claimId || claim?.patientId;
                if (!detailId) return;
                setSelectedDetailId(detailId);
                setOpenView(true);
              }}
            />
          )}
        </Grid>
      </Grid>
      <PatientDetailsDialog
        open={openView}
        onClose={() => {
          setOpenView(false);
          setSelectedDetailId(null);
        }}
        patient={selectedDetailPatient}
      />
      <Dialog open={openClaims} onClose={() => setOpenClaims(false)} fullWidth maxWidth="md">
        <DialogTitle>All Claims for {selectedPatient?.fullName || 'Patient'}</DialogTitle>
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
                  <TableCell>{c.createdAt ? new Date(c.createdAt).toLocaleString() : '-'}</TableCell>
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
          <Button onClick={() => setOpenClaims(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
