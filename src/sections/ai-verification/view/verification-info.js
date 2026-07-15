import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Box, Grid } from '@mui/material';

// ----------------------------------------------------------------------

// import PropTypes from 'prop-types';

VerificationInfo.propTypes = {
  verificationTimestamp: PropTypes.string,
  processingTime: PropTypes.string,
  totalChecks: PropTypes.number,
  passCount: PropTypes.number,
};

export function VerificationInfo({
  verificationTimestamp,
  processingTime,
  totalChecks,
  passCount,
}) {
  const mockStats = {
    accuracyRate: 99.2,
    averageProcessingTime: '<2 min',
    availability: '24/7',
    totalClaimsProcessed: '12,458',
    fraudDetectionRate: '98.7%',
    systemUptime: '99.9%',
  };

  return (
    <Card
      sx={{
        border: 2,
        borderColor: '#246BFD',
        borderRadius: 3,
        bgcolor: '#E3F2FD',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          AI Verification Engine
        </Typography>
        <Typography variant="body2" sx={{ mb: 3, lineHeight: 1.6 }}>
          This automated verification system uses advanced AI algorithms to validate claims against
          policy terms, coverage limits, and fraud indicators. All checks are performed in real-time
          with high accuracy using machine learning models trained on thousands of verified claims.
        </Typography>

        {/* Current Verification Details */}
        {(verificationTimestamp || processingTime || totalChecks) && (
          <Box
            sx={{
              mb: 3,
              p: 2,
              bgcolor: 'rgba(255, 255, 255, 0.6)',
              borderRadius: 2,
            }}
          >
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Current Verification Details
            </Typography>
            {verificationTimestamp && (
              <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                Timestamp: {verificationTimestamp}
              </Typography>
            )}
            {processingTime && (
              <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>
                Processing Time: {processingTime}
              </Typography>
            )}
            {totalChecks && passCount !== undefined && (
              <Typography variant="caption" sx={{ display: 'block' }}>
                Checks: {passCount}/{totalChecks} passed
              </Typography>
            )}
          </Box>
        )}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={4}>
            <Box textAlign="center">
              <Typography variant="h4" sx={{ color: '#246BFD', mb: 1 }}>
                {mockStats.accuracyRate}%
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Accuracy Rate
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={4}>
            <Box textAlign="center">
              <Typography variant="h4" sx={{ color: '#246BFD', mb: 1 }}>
                {mockStats.averageProcessingTime}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Avg Processing Time
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={4}>
            <Box textAlign="center">
              <Typography variant="h4" sx={{ color: '#246BFD', mb: 1 }}>
                {mockStats.availability}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Availability
              </Typography>
            </Box>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={4}>
            <Box textAlign="center">
              <Typography variant="h5" sx={{ color: '#246BFD', mb: 1 }}>
                {mockStats.totalClaimsProcessed}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Claims Processed
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={4}>
            <Box textAlign="center">
              <Typography variant="h5" sx={{ color: '#246BFD', mb: 1 }}>
                {mockStats.fraudDetectionRate}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Fraud Detection
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={4}>
            <Box textAlign="center">
              <Typography variant="h5" sx={{ color: '#246BFD', mb: 1 }}>
                {mockStats.systemUptime}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                System Uptime
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
