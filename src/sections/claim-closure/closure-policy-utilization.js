import PropTypes from 'prop-types';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Unstable_Grid2';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function ClosurePolicyUtilization({ utilization }) {
  const theme = useTheme();

  const renderCard = (title, amount, description, color) => {
    const isNumber = typeof amount === 'number' && !Number.isNaN(amount) && amount !== 'N.A.';
    const formattedAmount = isNumber ? `${amount.toLocaleString('en-US')} LAK` : 'N.A.';

    return (
      <Box
        sx={{
          p: 2,
          borderRadius: 2,
          bgcolor: alpha(theme.palette[color].main, 0.08),
        }}
      >
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
          {title}
        </Typography>
        <Typography variant="h6" sx={{ color: `${color}.main`, mb: 0.5 }}>
          {formattedAmount}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {description}
        </Typography>
      </Box>
    );
  };

  const percentage = Number(utilization.percentage) || 0;

  return (
    <Card>
      <CardHeader
        title="Policy Utilization"
        subheader="Annual coverage usage"
        avatar={
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(theme.palette.info.main, 0.08),
              color: 'info.main',
            }}
          >
            <Iconify icon="eva:pie-chart-2-fill" width={24} />
          </Box>
        }
      />

      <Stack spacing={3} sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid xs={12} md={4}>
            {renderCard(
              'Annual Limit',
              utilization.annualLimit,
              'Total coverage available',
              'info'
            )}
          </Grid>
          <Grid xs={12} md={4}>
            {renderCard('Used Amount', utilization.usedAmount, 'From this claim', 'warning')}
          </Grid>
          <Grid xs={12} md={4}>
            {renderCard(
              'Remaining Balance',
              utilization.remainingAmount,
              'Available for use',
              'success'
            )}
          </Grid>
        </Grid>

        <Box sx={{ position: 'relative' }}>
          <Box
            sx={{
              height: 12,
              borderRadius: 1,
              bgcolor: alpha(theme.palette.grey[500], 0.16),
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                height: 1,
                width: `${percentage}%`,
                minWidth: '40px',
                bgcolor: 'warning.main',
                borderRadius: 1,
                transition: 'width 0.5s ease-in-out',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                pr: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: 'common.white', fontWeight: 'bold', fontSize: 10 }}
              >
                {percentage.toFixed(1)}%
              </Typography>
            </Box>
          </Box>
          <Stack
            direction="row"
            justifyContent="space-between"
            sx={{ mt: 1, typography: 'caption', color: 'text.secondary' }}
          >
            <span>0 LAK</span>
            <span>
              {typeof utilization.annualLimit === 'number' && !Number.isNaN(utilization.annualLimit)
                ? `${utilization.annualLimit.toLocaleString('en-US')} LAK`
                : 'N.A.'}
            </span>
          </Stack>
        </Box>
      </Stack>
    </Card>
  );
}

ClosurePolicyUtilization.propTypes = {
  utilization: PropTypes.object,
};
