import PropTypes from 'prop-types';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
// utils
import { fNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

export default function AnalyticsClaimWidgetSummary({
  title,
  total,
  icon,
  percent,
  color = 'primary',
  sx,
  ...other
}) {
  const theme = useTheme();

  const badgeColor = percent < 0 ? theme.palette.error : theme.palette.success;

  return (
    <Card
      sx={{
        p: 3,
        backgroundColor: 'common.white',
        borderRadius: 2,
        boxShadow: theme.customShadows?.card || theme.shadows[2],
        ...sx,
      }}
      {...other}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          {icon ? (
            <Box
              sx={{
                width: 48,
                height: 48,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 2,
                bgcolor: alpha(theme.palette[color]?.main || theme.palette.primary.main, 0.08),
                color: theme.palette[color]?.main || theme.palette.primary.main,
              }}
            >
              {icon}
            </Box>
          ) : (
            <Box />
          )}

          {percent !== undefined && (
            <Box
              sx={{
                px: 1.25,
                py: 0.25,
                borderRadius: 999,
                typography: 'caption',
                fontWeight: 600,
                color: badgeColor.main,
                bgcolor: alpha(badgeColor.main, 0.12),
              }}
            >
              {percent > 0 && '+'}
              {percent}%
            </Box>
          )}
        </Stack>

        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {title}
          </Typography>
          <Typography variant="h3" sx={{ mt: 1 }}>
            {fNumber(total)}
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}

AnalyticsClaimWidgetSummary.propTypes = {
  color: PropTypes.string,
  icon: PropTypes.oneOfType([PropTypes.element, PropTypes.string]),
  percent: PropTypes.number,
  sx: PropTypes.object,
  title: PropTypes.string,
  total: PropTypes.number,
};

