import { useMemo, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
// @mui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha, useTheme } from '@mui/material/styles';
import { fDate } from 'src/utils/format-time';
// components
import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

function InfoRow({ icon, iconColor, label, value }) {
  return (
    <Stack direction="row" spacing={2} alignItems="flex-start">
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: 1.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha(iconColor, 0.12),
          color: iconColor,
          flexShrink: 0,
        }}
      >
        <Iconify icon={icon} width={18} />
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}

function PatientCard({ patient }) {
  const theme = useTheme();

  return (
    <Card
      className="printable-card"
      sx={{
        p: 3,
        borderRadius: 3,
        color: 'common.white',
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`,
        boxShadow: theme.customShadows?.z16,
        '@media print': {
          color: 'common.black',
          backgroundImage: 'none',
          backgroundColor: 'common.white',
          boxShadow: 'none',
          border: '2px solid #000',
          borderRadius: 2,
          maxWidth: '400px',
          margin: '0 auto',
        },
      }}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.common.white, 0.18),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                '@media print': {
                  bgcolor: 'transparent',
                  border: '1px solid #000',
                  color: '#000',
                },
              }}
            >
              <Iconify icon="eva:credit-card-outline" width={24} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ lineHeight: 1.1 }}>
                APA Health
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9, '@media print': { opacity: 1 } }}>
                Insurance Member Card
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ opacity: 0.85, '@media print': { opacity: 1 } }}>
              Member Since
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {patient.memberSince}
            </Typography>
          </Box>
        </Stack>

        <Box>
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
            spacing={2}
            sx={{ mb: 1 }}
          >
            <Box sx={{ flex: 1, minWidth: 0, maxWidth: 'calc(100% - 96px)', pr: 1 }}>
              <Typography variant="caption" sx={{ opacity: 0.85, '@media print': { opacity: 1 } }}>
                Patient Name
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  mt: 0.25,
                  whiteSpace: 'normal',
                  overflowWrap: 'break-word',
                  wordBreak: 'break-word',
                  maxWidth: '100%',
                  lineHeight: 1.1,
                }}
              >
                {patient.name}
              </Typography>
            </Box>

            {patient.faceImage && (
              <Box
                component="img"
                src={`data:image/jpeg;base64,${patient.faceImage}`}
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: 2,
                  objectFit: 'cover',
                  border: '2px solid rgba(255, 255, 255, 0.4)',
                  '@media print': {
                    border: '1px solid #000',
                  },
                }}
              />
            )}
          </Stack>

          <Box sx={{ display: 'none', '@media print': { display: 'block', mb: 2 } }}>
            <Typography variant="caption" sx={{ opacity: 1 }}>
              Coverage Type
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, mt: 0.25 }}>
              {patient.coverageType}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={2}>
          {/* <Grid xs={6}>
            <Typography variant="caption" sx={{ opacity: 0.85, '@media print': { opacity: 1 } }}>
              Policy Number
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {patient.policyNumber}
            </Typography>
          </Grid> */}
          <Grid xs={6}>
            <Typography variant="caption" sx={{ opacity: 0.85, '@media print': { opacity: 1 } }}>
              Insurer ID
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {patient.insurerId}
            </Typography>
          </Grid>
          <Grid xs={6}>
            <Typography variant="caption" sx={{ opacity: 0.85, '@media print': { opacity: 1 } }}>
              Date of Birth
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {patient.dobShort}
            </Typography>
          </Grid>
        </Grid>

        <Box
          sx={{
            p: 2.25,
            borderRadius: 2.5,
            bgcolor: alpha(theme.palette.common.white, 0.14),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            '@media print': {
              display: 'none',
            },
          }}
        >
          <Box>
            <Typography
              variant="caption"
              sx={{
                opacity: 0.9,
                display: 'block',
                '@media print': { opacity: 1, fontWeight: 'bold' },
              }}
            >
              Coverage Type
            </Typography>
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              {patient.coverageType}
            </Typography>
            <Typography
              variant="caption"
              sx={{ opacity: 0.9, display: 'block', mt: 0.25, '@media print': { opacity: 1 } }}
            >
              Limit: {patient.annualLimit} LAK
            </Typography>
          </Box>
        </Box>

        <Divider
          sx={{
            borderStyle: 'dashed',
            borderColor: alpha(theme.palette.common.white, 0.25),
            '@media print': { borderColor: '#000' },
          }}
        />

        <Typography variant="caption" sx={{ opacity: 0.9, '@media print': { opacity: 1 } }}>
          Valid until: {patient.validUntil}
        </Typography>
      </Stack>
    </Card>
  );
}

// ----------------------------------------------------------------------

export default function PatientCardGeneratedView() {
  const theme = useTheme();
  const settings = useSettingsContext();
  const location = useLocation();
  const navigate = useNavigate();
  const [policyInfo, setPolicyInfo] = useState(null);

  const patient = useMemo(() => {
    // Get patient data from navigation state (passed from registration)
    const fromState = location?.state?.patient;
    // Prefer image passed from registration (session copy is cleared before navigate); fallback for direct visits
    const faceImage =
      fromState?.faceImage || sessionStorage.getItem('FACE_REGISTRATION_IMAGE');

    if (fromState) {
      // Ensure all fields are properly set with fallbacks
      return {
        faceImage: faceImage || undefined,
        name: fromState.name || fromState.fullName || 'Unknown Patient',
        insurerId: fromState.insuredId || '',
        policyNumber: (fromState.policyNumber || '').split('-')[0],
        dobShort: fromState.dobShort || 'N/A',
        dobLong: fromState.dobLong || fromState.dateOfBirth || 'N/A',
        memberSince: policyInfo?.cover_start || 'N/A',
        coverageType:
          policyInfo?.cover_type || fromState.coverageType || fromState.insuranceType || 'N/A',
        coverageLimitShort: policyInfo?.limit
          ? `${policyInfo.limit} THB`
          : fromState.coverageLimitShort || fromState.coverageLimit || 'N/A',
        email: fromState.email || '',
        contact: fromState.contact || fromState.contactNumber || '',
        address: fromState.address || '',
        validUntil: policyInfo?.cover_end || 'N/A',
        annualLimit: parseFloat(
          (policyInfo?.Total_premium || fromState.annualLimit || 0).toString().replace(/,/g, '')
        ),
        currencySymbol: policyInfo?.currency_symbol || 'N/A',
        usedThisYear: fromState.usedThisYear || 0,
        // Keep reference to original data
        _id: fromState._id,
        fullName: fromState.fullName || fromState.name,
        dateOfBirth: fromState.dateOfBirth,
        insuranceType: policyInfo?.cover_type || fromState.insuranceType || fromState.coverageType,
        coverageLimit: policyInfo?.limit || fromState.coverageLimit || fromState.coverageLimitShort,
      };
    }

    return null;
  }, [location, policyInfo]);

  useEffect(() => {
    const fetchPolicyInfo = async () => {
      if (!patient.insurerId) return;

      try {
        // 1. Login to get token
        const loginResponse = await axios.post(`${process.env.REACT_APP_APAEASY_API}/login`, {
          username: 'APA',
          password: '123456',
        });
        const token = loginResponse.data?.token;

        if (token) {
          // 2. Call health/info to get coverage details
          const response = await axios.post(
            `${process.env.REACT_APP_APAEASY_API}/health/info`,
            {
              policy_id: patient.policyNumber,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
          setPolicyInfo(Array.isArray(response.data) ? response.data[0] : response.data);
        }
      } catch (error) {
        console.error('Error fetching coverage information:', error);
      }
    };

    fetchPolicyInfo();
  }, [patient.insurerId]);

  const remaining = Math.max(0, patient.annualLimit - patient.usedThisYear);
  const progress = patient.annualLimit > 0 ? (patient.usedThisYear / patient.annualLimit) * 100 : 0;

  const formatLAK = (n) =>
    new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(n || 0));

  return (
    <>
      <style>
        {`
          @media print {
            /* Hide everything basically */
            body * {
              visibility: hidden;
            }

            /* Make printable card visible */
            .printable-card, .printable-card * {
              visibility: visible !important;
              color: black !important;
            }

            .printable-card img {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            /* Center the card on the page */
            .printable-card {
              position: fixed !important;
              left: 50% !important;
              top: 50% !important;
              transform: translate(-50%, -50%) !important;
              
              width: 100% !important;
              max-width: 500px !important;
              margin: 0 !important;
              
              /* Reset Card styles for print */
              background-color: white !important;
              background-image: none !important;
              box-shadow: none !important;
              border: 2px solid black !important;
              border-radius: 12px !important;
              
              /* Ensure it's on top of everything else (white overlay effect) */
              z-index: 9999 !important;
            }

            /* Hide elements explicitly marked as no-print */
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>
      <Container maxWidth={settings.themeStretch ? false : 'lg'}>
        <Stack spacing={3} sx={{ py: { xs: 3, md: 4 } }}>
          <Box id="print-area">
            <Stack spacing={3}>
              <Stack spacing={0.75} sx={{ textAlign: 'center' }} className="no-print">
                <Typography variant="h3">Digital Patient Card Generated</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Card is ready for download and use
                </Typography>
              </Stack>

              <Card
                className="no-print"
                sx={{
                  p: { xs: 2.5, md: 3 },
                  borderRadius: 2.5,
                  color: 'common.white',
                  backgroundImage: `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.primary.main})`,
                  boxShadow: theme.customShadows?.z12,
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.common.white, 0.2),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Iconify icon="eva:checkmark-outline" width={28} />
                  </Box>

                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      Patient Successfully Registered
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Digital card has been generated and is ready to use
                    </Typography>
                  </Box>
                </Stack>
              </Card>

              <Grid container spacing={3}>
                <Grid xs={12} md={6}>
                  <Box className="printable-card-wrapper">
                    <PatientCard patient={patient} />
                  </Box>

                  <Stack direction="row" spacing={1.5} sx={{ mt: 2 }} className="no-print">
                    <Button
                      fullWidth
                      size="large"
                      variant="contained"
                      startIcon={<Iconify icon="eva:download-outline" />}
                      sx={{
                        borderRadius: 2,
                        py: 1.4,
                        backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.info.main})`,
                        boxShadow: theme.customShadows?.z12,
                        '&:hover': {
                          backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.info.dark})`,
                        },
                      }}
                      onClick={() => {
                        window.print();
                      }}
                    >
                      Download PDF
                    </Button>
                  </Stack>
                </Grid>

                <Grid xs={12} md={6} className="no-print">
                  <Card sx={{ p: 3, borderRadius: 2.5 }}>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Complete Patient Information
                    </Typography>

                    <Stack spacing={2.25}>
                      <InfoRow
                        icon="eva:file-text-outline"
                        iconColor={theme.palette.primary.main}
                        label="Policy Information"
                        value={`${patient.policyNumber}\n${
                          patient.coverageType || patient.insuranceType || 'Premium Health Coverage'
                        }`}
                      />
                      <InfoRow
                        icon="eva:phone-outline"
                        iconColor={theme.palette.success.main}
                        label="Contact Number"
                        value={patient.contact || 'N/A'}
                      />
                      {patient.email && (
                        <InfoRow
                          icon="eva:email-outline"
                          iconColor={theme.palette.warning.main}
                          label="Email Address"
                          value={patient.email}
                        />
                      )}
                      <InfoRow
                        icon="eva:pin-outline"
                        iconColor={theme.palette.error.main}
                        label="Address"
                        value={patient.address}
                      />
                      <InfoRow
                        icon="eva:calendar-outline"
                        iconColor={theme.palette.info.main}
                        label="Date of Birth"
                        value={fDate(patient.dobLong)}
                      />
                    </Stack>
                  </Card>

                  <Card
                    sx={{
                      p: 3,
                      borderRadius: 2.5,
                      mt: 3,
                      border: (themeVal) =>
                        `1px solid ${alpha(themeVal.palette.primary.main, 0.5)}`,
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Coverage Details
                    </Typography>

                    <Stack spacing={1.25}>
                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Annual Limit
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {formatLAK(patient.annualLimit)} {patient.currencySymbol}
                        </Typography>
                      </Stack>

                      {/* <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Used This Year
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {formatLAK(patient.usedThisYear)} LAK
                        </Typography>
                      </Stack>

                      <Stack direction="row" justifyContent="space-between">
                         <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          Remaining Balance
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 800, color: 'success.main' }}>
                          {formatLAK(remaining)} LAK
                        </Typography>
                      </Stack> */}

                      {/* <LinearProgress
                        variant="determinate"
                        value={Math.min(100, Math.max(0, progress))}
                        sx={{
                          mt: 1,
                          height: 10,
                          borderRadius: 99,
                          bgcolor: alpha(theme.palette.primary.main, 0.12),
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 99,
                            backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`,
                          },
                        }}
                      /> */}
                    </Stack>
                  </Card>

                  <Card sx={{ p: 3, borderRadius: 2.5, mt: 3 }} className="no-print">
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Next Steps
                    </Typography>

                    <Stack spacing={1.5}>
                      <Button
                        fullWidth
                        size="large"
                        variant="contained"
                        endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
                        sx={{
                          borderRadius: 2,
                          py: 1.35,
                          justifyContent: 'space-between',
                          px: 2.5,
                          backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`,
                          boxShadow: theme.customShadows?.z12,
                          '&:hover': {
                            backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.success.dark})`,
                          },
                          '& .MuiButton-endIcon': { ml: 2 },
                        }}
                        onClick={() => navigate('/dashboard/document-collection')}
                      >
                        Start Claim Process
                      </Button>

                      <Button
                        fullWidth
                        size="large"
                        variant="contained"
                        sx={{
                          borderRadius: 2,
                          py: 1.35,
                          bgcolor: (themeVal) => alpha(themeVal.palette.grey[500], 0.12),
                          color: 'text.primary',
                          boxShadow: 'none',
                          '&:hover': {
                            bgcolor: (themeVal) => alpha(themeVal.palette.grey[500], 0.18),
                            boxShadow: 'none',
                          },
                        }}
                        onClick={() => navigate('/dashboard')}
                      >
                        Return to Dashboard
                      </Button>
                    </Stack>
                  </Card>
                </Grid>
              </Grid>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </>
  );
}
