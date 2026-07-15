import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import { Container, Typography, Grid, Box, CircularProgress } from '@mui/material';
// components
import { useSettingsContext } from 'src/components/settings';
// api
import { useGetPatient } from 'src/api/patients';
// sections
import {
  VerificationSummary,
  VerificationStats,
  VerificationChecks,
  VerificationDecision,
  VerificationInfo,
} from './index';

// ----------------------------------------------------------------------

export default function AIVerificationView() {
  const settings = useSettingsContext();
  const navigate = useNavigate();

  const patientId = sessionStorage.getItem('patientToken');
  const { patient, patientLoading } = useGetPatient(patientId);
  const claimIdParam = patient?.claimId;

  const [verificationData, setVerificationData] = useState(null);
  const [loading, setLoading] = useState(true);

  const claimAmount = (() => {
    const fromStoredTotal = Number(patient?.claimAmountTotal ?? patient?.approvedAmount);
    if (Number.isFinite(fromStoredTotal) && fromStoredTotal > 0) {
      return `${fromStoredTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })} LAK`;
    }

    const lines = Array.isArray(patient?.policyCoverageLines) ? patient.policyCoverageLines : [];
    const sumFromLines = lines.reduce((sum, line) => sum + (Number(line?.invoiceAmount) || 0), 0);
    if (sumFromLines > 0) {
      return `${sumFromLines.toLocaleString('en-US', { maximumFractionDigits: 0 })} LAK`;
    }

    return 'N/A';
  })();

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      try {
        if (!claimIdParam) {
          if (!patientLoading) setLoading(false);
          return;
        }
        setLoading(true);
        const apiUrl = process.env.REACT_APP_AI_VERIFICATION_API;
        const response = await fetch(`${apiUrl}/api/validate-claim/non-network/${claimIdParam}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        if (active) {
          setVerificationData(data);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching verification data:', error);
        if (active) setLoading(false);
      }
    };

    if (!patientLoading) {
      fetchData();
    }
    return () => {
      active = false;
    };
  }, [claimIdParam, patientLoading]);

  if (loading || patientLoading) {
    return (
      <Container maxWidth={settings.themeStretch ? false : 'xl'}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (!verificationData) {
    return (
      <Container maxWidth={settings.themeStretch ? false : 'xl'}>
        <Typography variant="h6">
          Failed to load verification data or no Claim ID available.
        </Typography>
      </Container>
    );
  }

  const getIconForRule = (key) => {
    if (key.includes('name') || key.includes('policy_number')) return 'solar:user-id-bold';
    if (key.includes('period') || key.includes('date') || key.includes('days'))
      return 'solar:calendar-bold';
    if (key.includes('amount')) return 'solar:wallet-money-bold';
    return 'solar:shield-check-bold';
  };

  const rules = verificationData.rules || {};
  const verificationChecks = Object.keys(rules).map((key, index) => {
    const rule = rules[key];
    let status = 'pending';
    if (rule.passed === true) {
      status = 'pass';
    } else if (rule.passed === false) {
      status = rule.severity === 'HARD' ? 'fail' : 'warning';
    } else if (rule.passed === null) {
      status = 'fail';
    }

    const question =
      key
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ') + '?';

    return {
      id: String(index + 1),
      question,
      status,
      detail: rule.message || 'No details available',
      icon: getIconForRule(key),
      timestamp: new Date().toLocaleString(),
      confidence: rule.passed === null ? 0 : 100,
    };
  });

  const passCount = verificationChecks.filter((c) => c.status === 'pass').length;
  const warningCount = verificationChecks.filter((c) => c.status === 'warning').length;
  const failCount = verificationChecks.filter((c) => c.status === 'fail').length;

  let overallDecision = 'pass';
  if (verificationData.decision) {
    overallDecision = verificationData.decision.toLowerCase() === 'reject' ? 'fail' : 'pass';
  } else {
    overallDecision = failCount > 0 ? 'fail' : warningCount > 0 ? 'warning' : 'pass';
  }

  const getStatusConfig = (status) => {
    switch (status) {
      case 'pass':
        return {
          icon: 'solar:check-circle-bold',
          color: '#1BC47D',
          bgColor: '#E8F5E8',
          borderColor: '#1BC47D',
          label: 'Pass',
        };
      case 'warning':
        return {
          icon: 'solar:danger-triangle-bold',
          color: '#FF9C27',
          bgColor: '#FFF8E1',
          borderColor: '#FF9C27',
          label: 'Warning',
        };
      case 'fail':
        return {
          icon: 'solar:close-circle-bold',
          color: '#FF4E5A',
          bgColor: '#FFEBEE',
          borderColor: '#FF4E5A',
          label: 'Failed',
        };
      default:
        return {
          icon: 'solar:info-circle-bold',
          color: '#9E9E9E',
          bgColor: '#F5F5F5',
          borderColor: '#BDBDBD',
          label: 'Pending',
        };
    }
  };

  const handleNavigate = () => {
    navigate('/dashboard/approval-workflow');
  };

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Typography variant="h3" sx={{ mb: 1 }}>
        AI Claim Verification
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        Automated verification engine results
      </Typography>

      {/* Overall Summary */}
      <VerificationSummary
        passCount={passCount}
        totalCount={verificationChecks.length}
        claimId={verificationData.claim_id || claimIdParam}
        patientName={patient?.fullName || 'Unknown Profile'}
        overallDecision={overallDecision}
        claimAmount={claimAmount}
        verificationTimestamp={new Date().toLocaleString()}
        processingTime={'N/A'}
      />

      {/* Stats Overview */}
      <VerificationStats
        passCount={passCount}
        warningCount={warningCount}
        failCount={failCount}
        totalCount={verificationChecks.length}
      />

      {/* Verification Checks */}
      <VerificationChecks
        verificationChecks={verificationChecks}
        getStatusConfig={getStatusConfig}
      />

      {/* Decision Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <VerificationDecision overallDecision={overallDecision} onNavigate={handleNavigate} />
      </Grid>

      {/* Additional Info */}
      {/* <VerificationInfo
        verificationTimestamp={new Date().toLocaleString()}
        processingTime={'N/A'}
        totalChecks={verificationChecks.length}
        passCount={passCount}
      /> */}
    </Container>
  );
}
