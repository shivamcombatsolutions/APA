// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function ClosureLockedIndicator() {
  const renderItem = (label) => (
    <Stack direction="row" alignItems="center" spacing={1}>
      <Iconify icon="eva:checkmark-circle-2-fill" width={16} sx={{ color: 'success.main' }} />
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
    </Stack>
  );

  return (
    <Box
      sx={{
        p: 4,
        borderRadius: 2,
        textAlign: 'center',
        border: (theme) => `2px dashed ${theme.palette.divider}`,
        bgcolor: (theme) => alpha(theme.palette.grey[500], 0.04),
      }}
    >
      <Stack alignItems="center" spacing={2} sx={{ mb: 2 }}>
        <Iconify icon="solar:lock-keyhole-bold" width={48} sx={{ color: 'text.disabled' }} />
        <Box>
          <Typography variant="h6" sx={{ mb: 0.5 }}>
            Claim Record Secured
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            This claim has been closed and archived. No further modifications are allowed.
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" justifyContent="center" spacing={3}>
        {renderItem('Encrypted')}
        {renderItem('Archived')}
        {renderItem('Audit Complete')}
      </Stack>
    </Box>
  );
}
