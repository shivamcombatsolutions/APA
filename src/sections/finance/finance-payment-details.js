import PropTypes from 'prop-types';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

function lak(v) {
  if (v == null || v === '') return '—';
  const s = String(v).trim();
  if (/lak/i.test(s)) return s;
  return `${s} LAK`;
}

function formatLineNum(v) {
  if (v === null || v === undefined) return '—';
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export default function FinancePaymentDetails({ data, isValidated, onDownloadReceipt, status }) {
  const theme = useTheme();

  const isProcessed = status === 'processed' || status === 'settled';
  const lines = Array.isArray(data?.policyCoverageLines) ? data.policyCoverageLines : [];

  const claimTotal = data?.claimAmountTotal || data?.approvedAmount || '0';
  const deductions = data?.deductionsAmount ?? '0';

  const buttonLabel = 'Download Receipt';

  const renderItem = (label, value, isHighlight = false) => (
    <Box
      sx={{
        p: 2,
        borderRadius: 1.5,
        bgcolor: (t) => alpha(isHighlight ? t.palette.info.main : t.palette.grey[500], 0.08),
      }}
    >
      <Typography
        variant="caption"
        sx={{
          color: isHighlight ? 'info.main' : 'text.secondary',
          display: 'block',
          mb: 0.5,
        }}
      >
        {label}
      </Typography>
      <Typography variant={isHighlight ? 'h6' : 'subtitle2'} sx={{ color: isHighlight ? 'info.main' : 'text.primary' }}>
        {value}
      </Typography>
    </Box>
  );

  return (
    <Card>
      <CardHeader
        title="Payment Details"
        subheader="Transaction summary (from claim & policy coverage stored in the database)"
        action={
          <Button
            size="medium"
            variant="contained"
            disabled={!isValidated}
            onClick={onDownloadReceipt}
            startIcon={<Iconify icon="eva:download-fill" />}
            sx={{
              mt: 1,
              ...(!isProcessed &&
                isValidated && {
                  background: `linear-gradient(90deg, ${theme.palette.info.dark}, ${theme.palette.success.main})`,
                  boxShadow: theme.customShadows.z8,
                  transition: theme.transitions.create(['box-shadow', 'transform']),
                  '&:hover': {
                    boxShadow: theme.customShadows.z24,
                    background: `linear-gradient(90deg, ${theme.palette.info.main}, ${theme.palette.success.dark})`,
                  },
                }),
            }}
          >
            {buttonLabel}
          </Button>
        }
        avatar={
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (t) => alpha(t.palette.success.main, 0.08),
              color: 'success.main',
            }}
          >
            <Iconify icon="eva:credit-card-outline" width={24} />
          </Box>
        }
      />

      <Stack spacing={2} sx={{ p: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 2,
          }}
        >
          {renderItem('Payment request no.', data?.paymentRequestNo || '—')}
          {renderItem('Request date', data?.paymentRequestDate || '—')}
          {renderItem('Claim ID', data?.claimId || '—')}
          {renderItem('Policy / Re. No.', data?.policyNumber || '—')}
          {renderItem('Invoice no.', data?.invoiceNumber || '—')}
          {renderItem('Patient name', data?.patientName || '—')}
          {/* {renderItem('Company', data?.companyName || '—')} */}
          {renderItem('Treatment date', data?.treatmentDate || '—')}
          {renderItem('Claim amount', lak(claimTotal))}
          {renderItem('Deductions (no cover)', lak(deductions))}
          {renderItem('Co-payment', '0 LAK')}
          <Box sx={{ gridColumn: { xs: 'span 1', md: 'span 2' } }}>
            {renderItem('Net payable (approved)', lak(data?.approvedAmount), true)}
          </Box>
        </Box>

        {lines.length > 0 && (
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Policy coverage lines
            </Typography>
            <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.100' }}>
                    <TableCell>Cover</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell align="right">Claim</TableCell>
                    <TableCell align="right">Payable</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {lines.map((line, i) => (
                    <TableRow key={i}>
                      <TableCell>{line.coverType || '—'}</TableCell>
                      <TableCell sx={{ maxWidth: 200 }}>{line.coverNameEn || '—'}</TableCell>
                      <TableCell align="right">{formatLineNum(line.invoiceAmount)}</TableCell>
                      <TableCell align="right">{formatLineNum(line.apaCover)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Stack>
    </Card>
  );
}

FinancePaymentDetails.propTypes = {
  data: PropTypes.object,
  isValidated: PropTypes.bool,
  onDownloadReceipt: PropTypes.func,
  status: PropTypes.string,
};
