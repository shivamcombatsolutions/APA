import PropTypes from 'prop-types';
// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function FinanceSettlementReport({ data = {} }) {
  const { processingTime = '2-3 Days', transactionFee = '0 LAK', referenceNo = '---' } = data;

  const renderCard = (title, value, color) => (
    <Box
      sx={{
        p: 3,
        borderRadius: 2,
        bgcolor: (theme) => alpha(theme.palette[color].main, 0.08),
        textAlign: 'center',
      }}
    >
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
        {title}
      </Typography>
      <Typography variant="h6" sx={{ color: `${color}.main` }}>
        {value}
      </Typography>
    </Box>
  );

  return (
    <Card>
      <CardHeader
        title="Settlement Report"
        subheader="Generate payment confirmation report"
        action={
          <Button
            size="small"
            variant="soft"
            color="info"
            startIcon={<Iconify icon="eva:download-fill" />}
          >
            Download Report
          </Button>
        }
      />

      <Box sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid xs={12} md={4}>
            {renderCard('Processing Time', processingTime, 'info')}
          </Grid>
          <Grid xs={12} md={4}>
            {renderCard('Transaction Fee', transactionFee, 'success')}
          </Grid>
          <Grid xs={12} md={4}>
             {renderCard('Reference No.', referenceNo, 'warning')}
          </Grid>
        </Grid>
      </Box>
    </Card>
  );
}

FinanceSettlementReport.propTypes = {
  data: PropTypes.object,
};
