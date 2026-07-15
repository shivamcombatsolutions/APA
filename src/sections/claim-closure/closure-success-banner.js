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

export default function ClosureSuccessBanner({ claimDetails }) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        p: 3,
        mb: 3,
        color: 'common.white',
        backgroundImage: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.info.main} 100%)`,
        boxShadow: theme.customShadows.z8,
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={3}>
        <Stack direction="row" spacing={3} alignItems="center">
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(theme.palette.common.white, 0.2),
              backdropFilter: 'blur(8px)',
            }}
          >
            <Iconify icon="eva:checkmark-circle-2-fill" width={48} />
          </Box>
          <Box>
             <Typography variant="h4" sx={{ mb: 0.5 }}>
              Claim Successfully Closed
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
              {claimDetails.id} • {claimDetails.name} • {claimDetails.amount}
            </Typography>
            
            <Stack direction="row" spacing={3} sx={{ typography: 'caption' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                 <span style={{ opacity: 0.8 }}>Processed on:</span>
                 <b>{claimDetails.processedDate}</b>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                 <span style={{ opacity: 0.8 }}>Total Duration:</span>
                 <b>{claimDetails.duration}</b>
              </Box>
            </Stack>
          </Box>
        </Stack>

        <Box sx={{ textAlign: 'center', minWidth: 100 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              mx: 'auto',
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha(theme.palette.common.white, 0.2),
              backdropFilter: 'blur(8px)',
              mb: 1,
            }}
          >
            <Iconify icon="solar:lock-keyhole-bold" width={32} />
          </Box>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            Locked & Archived
          </Typography>
        </Box>
      </Stack>
    </Card>
  );
}

ClosureSuccessBanner.propTypes = {
  claimDetails: PropTypes.object,
};
