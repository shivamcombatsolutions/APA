import PropTypes from 'prop-types';
// @mui
import { Box, Card, Typography } from '@mui/material';

// ----------------------------------------------------------------------

ApprovalClaimSummary.propTypes = {
  claimId: PropTypes.string,
  patient: PropTypes.string,
  amount: PropTypes.string,
  type: PropTypes.string,
  completedStages: PropTypes.number,
  totalStages: PropTypes.number,
};

export default function ApprovalClaimSummary({ 
  claimId, 
  patient, 
  amount, 
  type, 
  completedStages, 
  totalStages 
}) {
  return (
    <Card sx={{ p: 3 }}>
      <Box
        display="grid"
        gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(5, 1fr)' }}
        gap={2}
      >
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block' }}>
            Claim ID
          </Typography>
          <Typography variant="subtitle2">{claimId}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block' }}>
            Patient
          </Typography>
          <Typography variant="subtitle2">{patient}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block' }}>
            Claim Amount
          </Typography>
          <Typography variant="subtitle2">{amount}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block' }}>
            Type
          </Typography>
          <Typography variant="subtitle2" sx={{ color: 'info.main' }}>
            {type}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', mb: 0.5, display: 'block' }}>
            Progress
          </Typography>
          <Typography variant="subtitle2">
            {completedStages}/{totalStages} Stages
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}
