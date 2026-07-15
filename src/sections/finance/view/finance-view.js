import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import LoadingButton from '@mui/lab/LoadingButton';
// components
import { useSettingsContext } from 'src/components/settings';
import Iconify from 'src/components/iconify';
import { paths } from 'src/routes/paths';
// api
import { useGetFinanceDetails } from 'src/api/finance';
//
import FinanceStatusBanner from '../finance-status-banner';
import FinanceBankDetails from '../finance-bank-details';
import FinancePaymentDetails from '../finance-payment-details';
// import FinanceTimeline from '../finance-timeline';
import FinanceSettlementReport from '../finance-settlement-report';
import FinancePaymentRequestPrint from '../finance-payment-request-print';

// ----------------------------------------------------------------------

export default function FinanceView() {
  const settings = useSettingsContext();
  const navigate = useNavigate();

  const patientId = sessionStorage.getItem('patientToken');
  const { finance: financeData, financeLoading: loading } = useGetFinanceDetails(patientId);

  const [openPrint, setOpenPrint] = useState(false);

  const printPayload = useMemo(() => {
    if (!financeData) return null;
    return {
      ...financeData,
      contactPhone: financeData.contactPhone || '',
    };
  }, [financeData]);

  const handleDownloadReceipt = useCallback(() => {
    setOpenPrint(true);
  }, []);

  const isProcessed = financeData?.status === 'processed' || financeData?.status === 'settled';

  if (loading) {
    return (
      <Container
        maxWidth={settings.themeStretch ? false : 'xl'}
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}
      >
        <CircularProgress />
      </Container>
    );
  }

  if (!financeData) {
    return (
      <Container maxWidth={settings.themeStretch ? false : 'xl'}>
        <Typography variant="h4">No Finance Data Found</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Typography variant="h3" sx={{ mb: 1 }}>
        Finance Processing
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 5 }}>
        Payment validation and settlement
      </Typography>

      <FinanceStatusBanner amount={financeData.approvedAmount} />

      <Grid container spacing={3}>
        <Grid xs={12}>
          <FinanceBankDetails data={financeData} isValidated />
        </Grid>

        <Grid xs={12}>
          <FinancePaymentDetails
            data={financeData}
            isValidated
            onDownloadReceipt={handleDownloadReceipt}
            status={financeData.status}
          />
        </Grid>

        {/* Transaction Timeline — hidden for now; uncomment to restore
        <Grid xs={12}>
          <FinanceTimeline timeline={financeData.transactionTimeline || []} />
        </Grid>
        */}

        <Grid xs={12}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
            <LoadingButton
              fullWidth
              size="large"
              variant="contained"
              endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
              onClick={() => navigate(paths.dashboard.claim.claimClosure)}
              sx={{
                ml: { md: 'auto' },
                py: 1.5,
                borderRadius: 2,
              }}
            >
              Continue to Claim Closure
            </LoadingButton>
          </Stack>
        </Grid>

        {isProcessed ? (
          <Grid xs={12}>
            <FinanceSettlementReport data={financeData.settlement} />
          </Grid>
        ) : null}
      </Grid>

      <FinancePaymentRequestPrint
        open={openPrint}
        onClose={() => setOpenPrint(false)}
        data={printPayload}
      />
    </Container>
  );
}
