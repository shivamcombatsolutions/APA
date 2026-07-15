import PropTypes from 'prop-types';
// @mui
import { Box, Card, Stack, Typography, useTheme } from '@mui/material';

// ----------------------------------------------------------------------

ApprovalProgressBar.propTypes = {
  completedCount: PropTypes.number,
  totalCount: PropTypes.number,
  currentRole: PropTypes.string,
};

export default function ApprovalProgressBar({ completedCount, totalCount, currentRole }) {
  const theme = useTheme();
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <Card
      sx={{
        p: 3,
        background: `linear-gradient(135deg, ${theme.palette.info.main} 0%, ${theme.palette.success.main} 100%)`,
        color: 'common.white',
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Box>
          <Typography variant="h6" sx={{ color: 'inherit' }}>
            Approval Progress
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Stage {completedCount} of {totalCount}: {currentRole || 'Completed'}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="h4" sx={{ color: 'inherit' }}>
            {progressPercent}%
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Complete
          </Typography>
        </Box>
      </Stack>

      <Box sx={{ width: '100%', bgcolor: 'rgba(255,255,255,0.2)', borderRadius: 1, height: 12 }}>
        <Box
          sx={{
            width: `${progressPercent}%`,
            height: '100%',
            bgcolor: 'common.white',
            borderRadius: 1,
            transition: 'width 0.5s ease-in-out',
          }}
        />
      </Box>
    </Card>
  );
}
