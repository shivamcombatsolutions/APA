import PropTypes from 'prop-types';
// @mui
import { useTheme, alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

function lakDisplay(v) {
  if (v == null || v === '') return '—';
  const s = String(v).trim();
  if (/lak/i.test(s)) return s;
  return `${s} LAK`;
}

export default function FinanceStatusBanner({ amount }) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        p: 3,
        mb: 3,
        color: 'common.white',
        backgroundImage: `linear-gradient(135deg, ${theme.palette.info.dark} 0%, ${theme.palette.success.main} 100%)`,
        boxShadow: theme.customShadows.z8,
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(theme.palette.common.white, 0.2),
              backdropFilter: 'blur(8px)',
            }}
          >
            <Iconify icon="solar:dollar-minimalistic-bold" width={32} />
          </Box>
          <Box>
            <Typography variant="h4" sx={{ mb: 0.5 }}>
              Ready for Payment
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              All approvals completed — review payment details and download the payment request
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
            Approved Amount
          </Typography>
          <Typography variant="h3">{lakDisplay(amount)}</Typography>
        </Box>
      </Stack>
    </Card>
  );
}

FinanceStatusBanner.propTypes = {
  amount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
