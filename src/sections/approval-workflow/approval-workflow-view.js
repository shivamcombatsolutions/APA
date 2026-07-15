import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import { Container, Stack, Typography, Box, Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
// api
import { useGetPatientLive, approvePatient, rejectPatient } from 'src/api/patients';
// auth
import { useAuthContext } from 'src/auth/hooks';
// components
import { useSettingsContext } from 'src/components/settings';
import { paths } from 'src/routes/paths';
//
import ApprovalClaimSummary from './approval-claim-summary';
import ApprovalProgressBar from './approval-progress-bar';
import HighValueClaimNotice from './high-value-claim-notice';
import ApprovalTimeline from './approval-timeline';
import ApprovalRejectModal from './approval-reject-modal';

// ----------------------------------------------------------------------

const STAGE_DEFINITIONS = [
  { id: '1', key: 'admin-review', role: 'Admin Review', avatar: 'A', requiredRole: 'admin' },
  { id: '2', key: 'doctor-review', role: 'Doctor Review', avatar: 'D', requiredRole: 'doctor' },
  { id: '3', key: 'manager-approval', role: 'Manager Approval', avatar: 'M', requiredRole: 'manager' },
  { id: '4', key: 'cco-approval', role: 'Chief Claims Officer', avatar: 'C', requiredRole: 'cco' },
  { id: '5', key: 'deputy-ceo-approval', role: 'Deputy CEO', avatar: 'DC', requiredRole: 'deputy_ceo' },
  { id: '6', key: 'final-approval', role: 'CEO / Executive Director', avatar: 'CE', requiredRole: ['ceo', 'executive_director'] },
];

function formatClaimAmount(patient) {
  if (!patient) return 'N/A';

  const fromStoredTotal = Number(patient.claimAmountTotal ?? patient.approvedAmount);
  if (Number.isFinite(fromStoredTotal) && fromStoredTotal > 0) {
    return `${fromStoredTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })} LAK`;
  }

  const lines = Array.isArray(patient.policyCoverageLines) ? patient.policyCoverageLines : [];
  const sumFromLines = lines.reduce((sum, line) => sum + (Number(line?.invoiceAmount) || 0), 0);
  if (sumFromLines > 0) {
    return `${sumFromLines.toLocaleString('en-US', { maximumFractionDigits: 0 })} LAK`;
  }

  return 'N/A';
}

export default function ApprovalWorkflowView() {
  const settings = useSettingsContext();
  const { user } = useAuthContext();
  const theme = useTheme();
  const navigate = useNavigate();
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [patientId, setPatientId] = useState(null);

  // Read patientId from sessionStorage once on mount
  useEffect(() => {
    const pid = sessionStorage.getItem('patientToken');
    if (pid) setPatientId(pid);
  }, []);

  // Live-polling SWR hook — auto-refreshes every 10 seconds
  const { patient, patientLoading, mutate } = useGetPatientLive(patientId, 10_000);

  // Derive claimData from patient
  const claimData = useMemo(() => {
    if (!patient) {
      return { claimId: '...', patient: 'Loading...', amount: '...', type: '...' };
    }
    return {
      claimId: patient.claimId || 'Unknown',
      patient: patient.fullName || 'Unknown',
      amount: formatClaimAmount(patient),
      type: patient.insuranceType || 'N/A',
    };
  }, [patient]);

  // Derive stages from patient
  const stages = useMemo(() => {
    if (!patient) return [];

    const historyMap = new Map();
    (patient.approvalHistory || []).forEach((h) => {
      historyMap.set(h.stage, h);
    });

    return STAGE_DEFINITIONS.map((def) => {
      const historyItem = historyMap.get(def.key);
      let status = 'pending';
      if (historyItem && historyItem.status === 'approved') status = 'completed';
      if (patient.currentStage === def.key) status = 'in-review';
      if (historyItem && historyItem.status === 'rejected') status = 'rejected';

      const requiredRoles = Array.isArray(def.requiredRole) ? def.requiredRole : [def.requiredRole];
      const canApprove = status === 'in-review' && requiredRoles.some((r) => user?.permissions?.includes(r));

      return {
        id: def.id,
        role: def.role,
        approver: historyItem ? historyItem.approvedByName : 'Pending',
        status,
        timestamp: historyItem ? new Date(historyItem.timestamp).toLocaleString() : null,
        duration: '1 day',
        avatar: def.avatar,
        canApprove,
        comments: historyItem ? historyItem.comments : '',
      };
    });
  }, [patient, user]);

  const handleApprove = async (stageId) => {
    try {
      if (!patientId) return;

      mutate((currentData) => {
        if (!currentData || !currentData.patient) return currentData;
        const p = currentData.patient;
        return {
          ...currentData,
          patient: {
            ...p,
            approvalHistory: [
              ...(p.approvalHistory || []),
              {
                stage: p.currentStage,
                status: 'approved',
                approvedByName: user?.displayName || user?.email || 'You',
                timestamp: new Date().toISOString(),
                comments: '',
              }
            ]
          }
        };
      }, false);

      await approvePatient(patientId);
      mutate();
    } catch (e) {
      console.error('Approval failed', e);
      mutate();
    }
  };

  const handleRejectInit = (stageId) => {
    setShowRejectModal(true);
  };

  const handleRejectConfirm = async (data) => {
    setShowRejectModal(false);
    try {
      if (!patientId) return;
      const comments = `Reason: ${data.reason}\nNotes: ${data.notes}`;

      mutate((currentData) => {
        if (!currentData || !currentData.patient) return currentData;
        const p = currentData.patient;
        return {
          ...currentData,
          patient: {
            ...p,
            approvalStatus: 'rejected',
            approvalHistory: [
              ...(p.approvalHistory || []),
              {
                stage: p.currentStage,
                status: 'rejected',
                approvedByName: user?.displayName || user?.email || 'You',
                timestamp: new Date().toISOString(),
                comments,
              }
            ]
          }
        };
      }, false);

      await rejectPatient(patientId, { comments, reason: data.reason, notes: data.notes });
      mutate();
    } catch (e) {
      console.error('Rejection failed', e);
      mutate();
    }
  };

  const completedCount = stages.filter((s) => s.status === 'completed').length;
  const currentStage = stages.find((s) => s.status === 'in-review');
  const rejectedStage = stages.find((s) => s.status === 'rejected');
  const isAdmin = user?.permissions?.includes('admin');
  const canReuploadAfterRejection = Boolean(rejectedStage && isAdmin);

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        {/* Header */}
        <Box>
          <Typography variant="h3">Approval Workflow</Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            Multi-level claim approval pipeline
          </Typography>
        </Box>

        {/* Sections */}
        <ApprovalClaimSummary
          claimId={claimData.claimId}
          patient={claimData.patient}
          amount={claimData.amount}
          type={claimData.type}
          completedStages={completedCount}
          totalStages={STAGE_DEFINITIONS.length}
        />

        <ApprovalProgressBar
          completedCount={completedCount}
          totalCount={STAGE_DEFINITIONS.length}
          currentRole={currentStage?.role}
        />

        {rejectedStage && (
          <Box sx={{ p: 2, bgcolor: 'error.lighter', color: 'error.main', borderRadius: 1 }}>
            <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
              Claim Returned for Correction by {rejectedStage.role}
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {rejectedStage.comments}
            </Typography>
            {canReuploadAfterRejection && (
              <Button
                size="small"
                variant="contained"
                color="error"
                sx={{ mt: 2 }}
                onClick={() =>
                  navigate(`${paths.dashboard.claim.documentCollection}?newClaim=1&reupload=1`)
                }
              >
                Reupload Document
              </Button>
            )}
          </Box>
        )}

        <ApprovalTimeline
          stages={stages}
          completedCount={completedCount}
          onApprove={handleApprove}
          onReject={handleRejectInit}
        />

        {/* <HighValueClaimNotice
          amount={claimData.amount}
          onViewGuidelines={() => console.log('View Guidelines')}
        /> */}
      </Stack>

      <ApprovalRejectModal
        open={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        onConfirm={handleRejectConfirm}
      />

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 2, mt: 3, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
        <Button
          size="large"
          variant="outlined"
          onClick={() => navigate(paths.dashboard.claim.aiVerification)}
          sx={{ px: 4, width: { xs: '100%', sm: 'auto' } }}
        >
          Back to AI Verification
        </Button>
        <Button
          size="large"
          variant="contained"
          disabled={completedCount !== STAGE_DEFINITIONS.length}
          onClick={() => navigate(paths.dashboard.claim.finance)}
          sx={{
            flex: 1,
            px: 4,
            width: { xs: '100%', sm: 'auto' },
            ...(completedCount === STAGE_DEFINITIONS.length && {
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`,
              color: 'common.white',
              '&:hover': {
                background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.success.dark})`,
              },
            }),
          }}
        >
          {completedCount === STAGE_DEFINITIONS.length ? 'Proceed to Finance' : 'Pending Approvals'}
        </Button>
      </Box>
    </Container>
  );
}
