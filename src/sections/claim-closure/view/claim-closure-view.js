import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
// components
import { useSettingsContext } from 'src/components/settings';
import Iconify from 'src/components/iconify';
// api
import { useGetPatient, getPatientDocument } from 'src/api/patients';
import { fDate, fDateTime } from 'src/utils/format-time';
import { fData } from 'src/utils/format-number';
// routes
import { paths } from 'src/routes/paths';
//
import ClosureSuccessBanner from '../closure-success-banner';
import ClosurePolicyUtilization from '../closure-policy-utilization';
import ClosureArchivedDocuments from '../closure-archived-documents';
import ClosureAuditTrail from '../closure-audit-trail';
import ClosureLockedIndicator from '../closure-locked-indicator';

// ----------------------------------------------------------------------

/** Parse stored amounts like "3,898,000", "3,898,000 LAK", or numbers. */
function parseLakNumber(value) {
  if (value == null || value === '') return NaN;
  const s = String(value).replace(/,/g, '').replace(/LAK/gi, '').trim();
  const n = parseFloat(s.replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : NaN;
}

/** Annual limit: patient.coverageLimit, else sum of line coverage amounts, else fallback. */
function extractAnnualLimitNumber(patient) {
  if (patient?.coverageLimit) {
    const limitStr = String(patient.coverageLimit)
      .replace(/,/g, '')
      .replace(/LAK/gi, '')
      .replace(/\/year/gi, '')
      .trim();
    const match = limitStr.match(/(\d+(?:\.\d+)?)\s*(M|K|million|thousand)?/i);
    if (match) {
      let num = parseFloat(match[1]);
      if (match[2] && (match[2].toLowerCase() === 'm' || match[2].toLowerCase() === 'million')) {
        num *= 1_000_000;
      } else if (match[2] && (match[2].toLowerCase() === 'k' || match[2].toLowerCase() === 'thousand')) {
        num *= 1_000;
      }
      if (Number.isFinite(num) && num > 0) return num;
    }
    const parsed = parseFloat(limitStr.replace(/[^\d.]/g, ''));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }

  const lines = patient?.policyCoverageLines || [];
  let sumCov = 0;
  lines.forEach((l) => {
    if (l?.coverageKind === 'amount' && l.coverageAmount != null) {
      sumCov += Number(l.coverageAmount) || 0;
    }
  });
  if (sumCov > 0) return sumCov;

  return 100_000_000;
}

/** Used for this claim: sum APA cover from saved policy lines, else finance.approvedAmount. */
function getUsedAmountNumber(patient) {
  const lines = patient?.policyCoverageLines || [];
  if (lines.length > 0) {
    return lines.reduce((s, l) => s + (Number(l?.apaCover) || 0), 0);
  }
  const fromFinance = parseLakNumber(patient?.finance?.approvedAmount);
  if (Number.isFinite(fromFinance) && fromFinance >= 0) return fromFinance;
  return 0;
}

export default function ClaimClosureView() {
  const settings = useSettingsContext();
  const navigate = useNavigate();

  const patientId = sessionStorage.getItem('patientToken');
  const { patient, patientLoading: loading } = useGetPatient(patientId);

  const handleDownload = useCallback(async (doc) => {
    // Skip download for mock documents
    if (doc?.id?.startsWith('mock-')) {
      console.log('Mock document download:', doc.name);
      return;
    }
    
    if (!patient?._id || !doc?.id) return;
    
    try {
      const response = await getPatientDocument(patient._id, doc.id, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.originalName || doc.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed', error);
    }
  }, [patient]);

  const handleView = useCallback(async (doc) => {
    // Skip view for mock documents
    if (doc?.id?.startsWith('mock-')) {
      console.log('Mock document view:', doc.name);
      return;
    }
    
    if (!patient?._id || !doc?.id) return;
    
    try {
      const response = await getPatientDocument(patient._id, doc.id, {
        responseType: 'blob',
      });
      // specific mime type ensures browser tries to open it
      const file = new Blob([response.data], { type: doc.type || 'application/pdf' });
      const url = window.URL.createObjectURL(file);
      window.open(url, '_blank');
    } catch (error) {
      console.error('View failed', error);
    }
  }, [patient]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Generate claim ID from patient ID or use finance claimId
  const generateClaimId = () => {
    if (patient?.finance?.claimId) {
      return patient.finance.claimId;
    }
    if (patient?._id) {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const patientIdShort = patient._id.slice(-6).toUpperCase();
      return `CLM-${dateStr.slice(2)}-${patientIdShort}`;
    }
    return 'CLM-2024-0000';
  };

  // Calculate duration from created to updated
  const calculateDuration = () => {
    if (patient?.createdAt && patient?.updatedAt) {
      const created = new Date(patient.createdAt);
      const updated = new Date(patient.updatedAt);
      const diffMs = updated - created;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      
      if (diffDays > 0) {
        return `${diffDays} day${diffDays !== 1 ? 's' : ''} ${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
      }
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
    }
    // Mock duration if dates not available
    return '3 days 5 hours';
  };

  const usedAmountNum = getUsedAmountNumber(patient);
  const annualLimitNum = extractAnnualLimitNumber(patient);
  let remainingAmountNum = annualLimitNum - usedAmountNum;
  if (remainingAmountNum < 0) remainingAmountNum = 0;
  let utilizationPercentage = 0;
  if (Number.isFinite(annualLimitNum) && annualLimitNum > 0 && Number.isFinite(usedAmountNum)) {
    utilizationPercentage = (usedAmountNum / annualLimitNum) * 100;
  }

  const utilization = {
    annualLimit: annualLimitNum,
    usedAmount: usedAmountNum,
    remainingAmount: remainingAmountNum,
    percentage: Math.min(100, Math.max(0, utilizationPercentage)),
  };

  // Map backend data to UI models
  const claimDetails = {
    id: generateClaimId(),
    name: patient?.fullName || 'N.A.',
    amount:
      usedAmountNum > 0 ? `${usedAmountNum.toLocaleString('en-US')} LAK` : 'N.A.',
    processedDate: patient?.updatedAt ? fDate(patient.updatedAt) : fDate(new Date()),
    duration: calculateDuration(),
  };

  // Format documents with better name handling
  const formatDocumentName = (docKey) => {
    if (!docKey) return 'Document';
    return docKey
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const documents = (patient?.documents || []).map((doc) => {
    const formattedName = formatDocumentName(doc.docKey);
    const displayName = formattedName || doc.originalName || 'Document';

    return {
      id: doc._id,
      name: displayName,
      fileName: doc.originalName || displayName,
      originalName: doc.originalName || displayName,
      type: doc.mimeType || 'application/pdf',
      size: doc.size ? fData(doc.size) : 'N.A.',
      date: doc.createdAt ? fDate(doc.createdAt) : fDate(new Date()),
    };
  });

  // Add mock documents if no documents exist (for demo purposes)
  const finalDocuments = documents.length > 0 ? documents : [
    {
      id: 'mock-1',
      name: 'Medical Invoice',
      fileName: 'medical-invoice.pdf',
      originalName: 'medical-invoice.pdf',
      type: 'application/pdf',
      size: '2.5 MB',
      date: fDate(new Date()),
    },
    {
      id: 'mock-2',
      name: 'Prescription',
      fileName: 'prescription.pdf',
      originalName: 'prescription.pdf',
      type: 'application/pdf',
      size: '1.2 MB',
      date: fDate(new Date()),
    },
    {
      id: 'mock-3',
      name: 'Medical Reports',
      fileName: 'medical-reports.pdf',
      originalName: 'medical-reports.pdf',
      type: 'application/pdf',
      size: '3.1 MB',
      date: fDate(new Date()),
    },
    {
      id: 'mock-4',
      name: 'Discharge Summary',
      fileName: 'discharge-summary.pdf',
      originalName: 'discharge-summary.pdf',
      type: 'application/pdf',
      size: '1.8 MB',
      date: fDate(new Date()),
    },
  ];

  // Generate audit trail from approval history or create mock data
  const generateAuditTrail = () => {
    if (patient?.approvalHistory && patient.approvalHistory.length > 0) {
      return patient.approvalHistory.map((log) => ({
        action: log.stage.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        user: log.approvedByName || 'System',
        timestamp: fDateTime(log.timestamp),
        details: log.comments || log.status || 'Approved',
      }));
    }
    
    // Mock audit trail if no history available
    const now = new Date();
    const stages = [
      { stage: 'admin-review', name: 'Admin Review', user: 'Dr. Vongphachanh Souvannavong', hoursAgo: 72 },
      { stage: 'doctor-review', name: 'Doctor Review', user: 'Dr. Somsak Phanthavong', hoursAgo: 48 },
      { stage: 'manager-approval', name: 'Manager Approval', user: 'Manager John Doe', hoursAgo: 24 },
      { stage: 'cco-approval', name: 'CCO Approval', user: 'CCO Jane Smith', hoursAgo: 12 },
      { stage: 'deputy-ceo-approval', name: 'Deputy CEO Approval', user: 'Deputy CEO Sarah Lee', hoursAgo: 9 },
      { stage: 'final-approval', name: 'Final Approval', user: 'CEO Michael Brown', hoursAgo: 6 },
    ];
    
    return stages.map((stage) => {
      const timestamp = new Date(now.getTime() - stage.hoursAgo * 60 * 60 * 1000);
      return {
        action: stage.name,
        user: stage.user,
        timestamp: fDateTime(timestamp),
        details: 'Claim approved and verified',
      };
    });
  };

  const auditTrail = generateAuditTrail();

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Typography variant="h3" sx={{ mb: 1 }}>
        Claim Closure
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 5 }}>
        Final closure and archival of completed claim
      </Typography>

      {/* <ClosureSuccessBanner claimDetails={claimDetails} /> */}

      <ClosurePolicyUtilization utilization={utilization} />

      <Grid container spacing={3} sx={{ mt: 0 }}>
        <Grid xs={12} md={7}>
          <ClosureArchivedDocuments 
            documents={finalDocuments} 
            onDownload={handleDownload}
            onView={handleView}
          />
        </Grid>

        <Grid xs={12} md={5}>
          <ClosureAuditTrail logs={auditTrail} />
        </Grid>
      </Grid>

      <Box sx={{ mt: 3 }}>
        <ClosureLockedIndicator />
      </Box>

      <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
        <Button
          fullWidth
          size="large"
          color="inherit"
          variant="contained"
          onClick={() => navigate('/')}
        >
          Return to Dashboard
        </Button>
        <Button
          fullWidth
          size="large"
          variant="contained"
          onClick={() => navigate(`${paths.dashboard.claim.documentCollection}?newClaim=1`)}
          endIcon={<Iconify icon="eva:plus-fill" />}
          sx={{
            backgroundImage: (theme) =>
              `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.info.main} 100%)`,
          }}
        >
          Create New Claim
        </Button>
        {/* <Button
          fullWidth
          size="large"
          variant="contained"
          onClick={() => navigate(paths.dashboard.claim.communications)}
          endIcon={<Iconify icon="eva:arrow-forward-fill" />}
          sx={{
            backgroundImage: (theme) =>
              `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.success.main} 100%)`,
          }}
        >
          Send Notifications
        </Button> */}
      </Stack>
    </Container>
  );
}
