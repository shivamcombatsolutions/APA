import PropTypes from 'prop-types';
// @mui
import { Box, Card, Stack, Typography, Button } from '@mui/material';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

HighValueClaimNotice.propTypes = {
  amount: PropTypes.string,
  onViewGuidelines: PropTypes.func,
};

export default function HighValueClaimNotice({ amount, onViewGuidelines }) {
  return (
    <Card
      sx={{
        p: 3,
        bgcolor: 'warning.lighter',
        color: 'warning.darker',
        border: '1px solid',
        borderColor: 'warning.main',
      }}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Box
          sx={{
            width: 48,
            height: 48,
            bgcolor: 'warning.main',
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Iconify icon="eva:alert-triangle-fill" width={24} sx={{ color: 'common.white' }} />
        </Box>
        <Box>
          <Typography variant="h6" sx={{ mb: 1, color: 'inherit' }}>
            High-Value Claim Notice
          </Typography>
          <Typography variant="body2" sx={{ mb: 2, color: 'inherit', opacity: 0.9 }}>
            This claim amount ({amount}) requires standard approval workflow. Claims above
            30,000,000 LAK require Board approval, and claims above 50,000,000 LAK require
            Shareholder Committee approval.
          </Typography>
          <Button
            color="warning"
            endIcon={<Iconify icon="eva:arrow-forward-fill" />}
            onClick={onViewGuidelines}
            sx={{ pl: 0, '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}
          >
            View Escalation Guidelines
          </Button>
        </Box>
      </Stack>
    </Card>
  );
}
