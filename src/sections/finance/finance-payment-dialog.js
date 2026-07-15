import PropTypes from 'prop-types';
// @mui
import { useTheme, alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
// components
import Iconify from 'src/components/iconify';
import { useNavigate } from 'react-router-dom';
import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------

export default function FinancePaymentDialog({ open, onClose, amount, onConfirm }) {
  const theme = useTheme();
  const navigate = useNavigate();

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Stack
        spacing={3}
        sx={{
          p: 5,
          textAlign: 'center',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'success.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            mb: 1,
            boxShadow: theme.customShadows.z24,
          }}
        >
          <Iconify icon="eva:checkmark-fill" width={48} />
        </Box>

        <Box>
          <Typography variant="h4" sx={{ mb: 1, color: 'text.primary' }}>
             Payment Confirmed!
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Payment of <strong>{amount} LAK</strong> has been processed successfully
          </Typography>
        </Box>

        <Button
          fullWidth
          size="large"
          variant="contained"
          onClick={() => {
            if (onConfirm) onConfirm();
            navigate(paths.dashboard.claim.claimClosure);
          }}
          sx={{
            py: 1.5,
            bgcolor: 'common.black',
            color: 'common.white',
            '&:hover': {
              bgcolor: 'grey.800',
            },
          }}
        >
          Continue to Claim Closure
        </Button>
      </Stack>
    </Dialog>
  );
}

FinancePaymentDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  amount: PropTypes.string,
  onConfirm: PropTypes.func,
};
