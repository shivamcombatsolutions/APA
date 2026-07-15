import PropTypes from 'prop-types';
// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function FinanceBankDetails({ data, isValidated }) {
  const displayValue = (value) => (value === null || value === undefined || value === '' ? '—' : value);

  const renderItem = (label, value) => (
    <Box
      sx={{
        p: 2,
        borderRadius: 1.5,
        bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
      }}
    >
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
        {label}
      </Typography>
      <Typography variant="subtitle2">{displayValue(value)}</Typography>
    </Box>
  );

  return (
    <Card>
      <CardHeader
        title="Bank Account Validation"
        subheader="Beneficiary account details"
        avatar={
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
              color: 'info.main',
            }}
          >
            <Iconify icon="eva:home-outline" width={24} />
          </Box>
        }
      />

      <Box
        sx={{
          p: 3,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2,
        }}
      >
        <Stack spacing={2}>
          {renderItem('Bank Name', data.bankName)}
          {renderItem('Account Number', data.accountNumber)}
        </Stack>

        <Stack spacing={2}>
          {renderItem('Account Holder Name', data.accountName)}
          {renderItem('Payment Method', data.paymentMethod)}
        </Stack>
{/* 
        <Box
          sx={{
            p: 2,
            mt: 1,
            borderRadius: 1.5,
            border: (theme) => `1px solid ${isValidated ? theme.palette.success.main : theme.palette.error.main}`,
            bgcolor: (theme) => alpha(isValidated ? theme.palette.success.main : theme.palette.error.main, 0.08),
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Iconify
            icon={isValidated ? 'eva:checkmark-circle-2-fill' : 'eva:alert-circle-fill'}
            width={24}
            sx={{ color: isValidated ? 'success.main' : 'error.main' }}
          />
          <Box>
            <Typography variant="subtitle2" sx={{ color: 'text.primary' }}>
              {isValidated ? 'Account Validated' : 'Validation Failed'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {isValidated ? 'Name matches policy holder' : 'Account name mismatch'}
            </Typography>
          </Box>
        </Box> */}
      </Box>
    </Card>
  );
}

FinanceBankDetails.propTypes = {
  data: PropTypes.object,
  isValidated: PropTypes.bool,
};
