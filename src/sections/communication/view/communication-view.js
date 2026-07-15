import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme } from '@mui/material/styles';
// components
import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';
// api
import { useGetPatient } from 'src/api/patients';
import { fDate } from 'src/utils/format-time';
// routes
import { paths } from 'src/routes/paths';
//
import CommunicationSummary from '../communication-summary';
import CommunicationChannels from '../communication-channels';
import CommunicationPreview from '../communication-preview';

// ----------------------------------------------------------------------

export default function CommunicationView() {
  const theme = useTheme();
  const navigate = useNavigate();
  const settings = useSettingsContext();

  const patientId = sessionStorage.getItem('patientToken');
  const { patient, patientLoading: loading } = useGetPatient(patientId);

  const [notificationChannels, setNotificationChannels] = useState({
    sms: true,
    email: true,
    whatsapp: true,
    portal: false,
  });

  const [notificationSent, setNotificationSent] = useState(false);
  const generateClaimId = () => {
    if (patient?.finance?.claimId) {
      return patient.finance.claimId;
    }
    if (patient?._id) {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const patientIdShort = patient._id.slice(-6).toUpperCase();
      return `CLM-${dateStr.slice(2)}-${patientIdShort}`;
    }
    return 'CLM-2024-0000';
  };

  // Get approved amount
  const getApprovedAmount = () => {
    if (patient?.finance?.approvedAmount) {
      const amount = typeof patient.finance.approvedAmount === 'string'
        ? parseFloat(patient.finance.approvedAmount.replace(/,/g, ''))
        : parseFloat(patient.finance.approvedAmount);
      if (!isNaN(amount)) {
        return amount.toLocaleString('en-US');
      }
    }
    return '16,600,000'; // Mock default
  };

  // Get payment date
  const getPaymentDate = () => {
    if (patient?.updatedAt) {
      return fDate(patient.updatedAt, 'dd MMMM yyyy');
    }
    return fDate(new Date(), 'dd MMMM yyyy');
  };

  // Get finance status
  const getFinanceStatus = () => {
    if (patient?.finance?.status === 'settled') {
      return 'Approved & Paid';
    }
    if (patient?.finance?.status === 'processed') {
      return 'Approved & Processed';
    }
    if (patient?.approvalStatus === 'approved') {
      return 'Approved';
    }
    return 'Approved & Paid'; // Default
  };

  const claimId = generateClaimId();
  const approvedAmount = getApprovedAmount();
  const paymentDate = getPaymentDate();
  const status = getFinanceStatus();
  const trackingLink = `https://apa.claims/track/${claimId}`;

  // Notification Summary with patient data
  const notificationSummary = {
    claimId,
    status,
    approvedAmount: `${approvedAmount} LAK`,
    paymentDate,
    trackingLink,
  };

  // Message templates with patient data
  const patientName = patient?.fullName || 'Valued Patient';
  const messageTemplate = {
    sms: `APA Insurance: Your claim ${claimId} has been approved. Amount: ${approvedAmount} LAK. Payment processed on ${paymentDate}. Track: ${trackingLink}`,
    email: {
      subject: `Claim Approved - ${claimId}`,
      body: `Dear ${patientName},\n\nWe are pleased to inform you that your health insurance claim has been successfully processed.\n\nClaim ID: ${claimId}\nStatus: ${status}\nApproved Amount: ${approvedAmount} LAK\nPayment Date: ${paymentDate}\n\nThe payment has been transferred to your registered bank account. You can track your claim status at: ${trackingLink}\n\nThank you for choosing APA Health Insurance.\n\nBest regards,\nAPA Claims Team`,
    },
  };

  const toggleChannel = (channel) => {
    setNotificationChannels((prev) => ({ ...prev, [channel]: !prev[channel] }));
  };

  const handleSendNotifications = () => {
    setNotificationSent(true);
    setTimeout(() => {
      // Navigate or close
      // navigate('/'); 
      setNotificationSent(false); // For demo, just reset or navigate
    }, 2000);
  };

  const hasSelectedChannels = Object.values(notificationChannels).some((v) => v);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 5 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Communication Panel
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Send claim status notifications to patient
          </Typography>
        </Box>
      </Stack>

      <CommunicationSummary summary={notificationSummary} />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <CommunicationChannels 
            channels={notificationChannels} 
            onToggle={toggleChannel}
            patient={patient}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <CommunicationPreview 
            channels={notificationChannels}
            templates={messageTemplate}
            summary={notificationSummary}
          />
        </Grid>
      </Grid>

      {/* Auto-generated Summary & Actions */}
      <Stack spacing={3} sx={{ mt: 3 }}>
        <Card sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Auto-Generated Notification Summary</Typography>
            <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                    <Box sx={{ p: 2, bgcolor: 'background.neutral', borderRadius: 1.5 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                            Patient Information
                        </Typography>
                        <Stack spacing={0.5}>
                            <Typography variant="subtitle2">Name: {patient?.fullName || 'N.A.'}</Typography>
                            <Typography variant="subtitle2">Policy: {patient?.policyNumber || 'N.A.'}</Typography>
                            <Typography variant="subtitle2">Contact: {patient?.contactNumber || 'N.A.'}</Typography>
                            {patient?.email && (
                              <Typography variant="subtitle2">Email: {patient.email}</Typography>
                            )}
                        </Stack>
                    </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Box sx={{ p: 2, bgcolor: 'background.neutral', borderRadius: 1.5 }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
                            Claim Details
                        </Typography>
                        <Stack spacing={0.5}>
                            <Typography variant="subtitle2">Claim ID: {notificationSummary.claimId}</Typography>
                            <Typography variant="subtitle2">Amount: {notificationSummary.approvedAmount}</Typography>
                            <Typography variant="subtitle2">Date: {notificationSummary.paymentDate}</Typography>
                        </Stack>
                    </Box>
                </Grid>
            </Grid>
        </Card>

        <Stack direction="row" alignItems="center" spacing={2}>
            <Button 
                size="large" 
                variant="outlined" 
                color="inherit" 
                onClick={() => navigate(paths.dashboard.claim.claimClosure)}
                sx={{ flex: 1, py: 1.5 }}
            >
                Back to Closure
            </Button>
            
            <Button
                size="large"
                variant="contained"
                disabled={!hasSelectedChannels}
                onClick={handleSendNotifications}
                endIcon={<Iconify icon="eva:arrow-forward-fill" />}
                sx={{
                    flex: 2,
                    py: 1.5,
                    bgcolor: hasSelectedChannels ? 'primary.main' : 'action.disabledBackground',
                    background: hasSelectedChannels ? 'linear-gradient(to right, #246BFD, #1BC47D)' : undefined,
                    color: 'white',
                    boxShadow: hasSelectedChannels ? theme.customShadows.primary : 'none',
                    '&:hover': {
                        boxShadow: hasSelectedChannels ? theme.customShadows.z8 : 'none',
                    }
                }}
            >
                Send Notifications
            </Button>
        </Stack>
      </Stack>

      <Dialog open={notificationSent} maxWidth="xs" fullWidth>
        <DialogContent sx={{ textAlign: 'center', py: 5, px: 3 }}>
            <Box
                sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    bgcolor: 'success.main',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                }}
            >
                <Iconify icon="eva:checkmark-circle-2-fill" width={48} sx={{ color: 'white' }} />
            </Box>

            <Typography variant="h4" sx={{ mb: 1 }}>Notifications Sent!</Typography>
            
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                Patient has been notified via{' '}
                {Object.entries(notificationChannels)
                    .filter(([_, v]) => v)
                    .map(([k]) => k.toUpperCase())
                    .join(', ')}
            </Typography>

            {/* <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                Redirecting to dashboard...
            </Typography> */}
        </DialogContent>
      </Dialog>

    </Container>
  );
}
