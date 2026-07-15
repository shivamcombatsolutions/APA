import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Box } from '@mui/material';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

VerificationSummary.propTypes = {
  passCount: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
  claimId: PropTypes.string.isRequired,
  patientName: PropTypes.string.isRequired,
  overallDecision: PropTypes.string.isRequired,
  claimAmount: PropTypes.string,
  verificationTimestamp: PropTypes.string,
  processingTime: PropTypes.string,
};

export function VerificationSummary({
  passCount,
  totalCount,
  claimId,
  patientName,
  overallDecision,
  claimAmount,
  verificationTimestamp,
  processingTime,
}) {
  const getDecisionGradient = () => {
    switch (overallDecision) {
      case 'pass':
        return 'linear-gradient(135deg, #1BC47D 0%, #246BFD 100%)';
      case 'warning':
        return 'linear-gradient(135deg, #FF9C27 0%, #FF6B35 100%)';
      case 'fail':
        return 'linear-gradient(135deg, #FF4E5A 0%, #FF1744 100%)';
      default:
        return 'linear-gradient(135deg, #9E9E9E 0%, #757575 100%)';
    }
  };

  return (
    <Card
      sx={{
        mb: 4,
        background: getDecisionGradient(),
        color: 'white',
        borderRadius: 3,
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" sx={{ mb: 1 }}>
              Verification Complete
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
              Claim ID: {claimId}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
              Patient: {patientName}
            </Typography>
            {claimAmount && (
              <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                Claim Amount: {claimAmount}
              </Typography>
            )}
            {verificationTimestamp && (
              <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mt: 1 }}>
                Verified: {verificationTimestamp}
                {processingTime && ` • Processing time: ${processingTime}`}
              </Typography>
            )}
          </Box>
          <Box textAlign="right">
            <Typography variant="h1" sx={{ mb: 1 }}>
              {passCount}/{totalCount}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Checks Passed
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mt: 1 }}>
              {((passCount / totalCount) * 100).toFixed(0)}% Success Rate
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
