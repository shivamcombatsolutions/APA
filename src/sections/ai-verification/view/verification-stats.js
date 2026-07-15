import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Box, Grid, LinearProgress } from '@mui/material';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

VerificationStats.propTypes = {
  passCount: PropTypes.number.isRequired,
  warningCount: PropTypes.number.isRequired,
  failCount: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
};

export function VerificationStats({ passCount, warningCount, failCount, totalCount }) {
  const StatCard = ({ icon, color, bgColor, borderColor, count, label, progress }) => (
    <Card
      sx={{
        border: 2,
        borderColor,
        borderRadius: 3,
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <Box
            sx={{
              width: 48,
              height: 48,
              bgcolor: bgColor,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Iconify icon={icon} sx={{ color, fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="h4" sx={{ color: 'text.primary' }}>
              {count}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {label}
            </Typography>
          </Box>
        </Box>
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            height: 8,
            borderRadius: 4,
            backgroundColor: '#E0E0E0',
            '& .MuiLinearProgress-bar': {
              backgroundColor: color,
              borderRadius: 4,
            },
          }}
        />
      </CardContent>
    </Card>
  );

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      <Grid item xs={12} md={4}>
        <StatCard
          icon="solar:check-circle-bold"
          color="#1BC47D"
          bgColor="#E8F5E8"
          borderColor="#1BC47D"
          count={passCount}
          label="Passed"
          progress={(passCount / totalCount) * 100}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <StatCard
          icon="solar:danger-triangle-bold"
          color="#FF9C27"
          bgColor="#FFF8E1"
          borderColor="#FF9C27"
          count={warningCount}
          label="Warnings"
          progress={(warningCount / totalCount) * 100}
        />
      </Grid>

      <Grid item xs={12} md={4}>
        <StatCard
          icon="solar:close-circle-bold"
          color="#FF4E5A"
          bgColor="#FFEBEE"
          borderColor="#FF4E5A"
          count={failCount}
          label="Failed"
          progress={(failCount / totalCount) * 100}
        />
      </Grid>
    </Grid>
  );
}
