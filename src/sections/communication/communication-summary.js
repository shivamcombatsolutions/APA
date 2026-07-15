import PropTypes from 'prop-types';
// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function CommunicationSummary({ summary }) {
  return (
    <Card
      sx={{
        p: 3,
        mb: 3,
        color: 'white',
        background: 'linear-gradient(to right, #246BFD, #1BC47D)',
        boxShadow: (theme) => theme.customShadows ? theme.customShadows.z8 : 4,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            display: 'flex',
            borderRadius: 2,
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(4px)',
          }}
        >
          <Iconify icon="eva:bell-fill" width={32} />
        </Box>

        <Box>
          <Typography variant="h5" sx={{ mb: 0.5 }}>
            Ready to Notify Patient
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            Send claim completion notification via multiple channels
          </Typography>
        </Box>
      </Stack>

      <Box
        sx={{
          p: 2,
          borderRadius: 1.5,
          bgcolor: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(4px)',
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)',
          },
        }}
      >
        <Box>
          <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
            Claim ID
          </Typography>
          <Typography variant="subtitle2">{summary.claimId}</Typography>
        </Box>

        <Box>
          <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
            Status
          </Typography>
          <Typography variant="subtitle2">{summary.status}</Typography>
        </Box>

        <Box>
          <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
            Amount
          </Typography>
          <Typography variant="subtitle2">{summary.approvedAmount}</Typography>
        </Box>

        <Box>
          <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
            Payment Date
          </Typography>
          <Typography variant="subtitle2">{summary.paymentDate}</Typography>
        </Box>
      </Box>
    </Card>
  );
}

CommunicationSummary.propTypes = {
  summary: PropTypes.object,
};
