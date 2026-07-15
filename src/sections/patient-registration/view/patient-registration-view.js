// @mui
import Grid from '@mui/material/Unstable_Grid2';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
// components
import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';
import { paths } from 'src/routes/paths';
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import LoadingButton from '@mui/lab/LoadingButton';
import { useSnackbar } from 'notistack';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { parse, format, isValid } from 'date-fns';
// api
import { createPatient } from 'src/api/patients';
import { verifyDocument } from 'src/api/doc-extraction';
import axios from 'axios';

// ----------------------------------------------------------------------

export default function PatientRegistrationView() {
  const theme = useTheme();
  const settings = useSettingsContext();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const faceRegistrationId = sessionStorage.getItem('FACE_REGISTRATION_ID');
  if (!faceRegistrationId) {
    sessionStorage.removeItem('FACE_REGISTRATION_IMAGE');
  }
  const faceRegistrationImage = sessionStorage.getItem('FACE_REGISTRATION_IMAGE');

  const [networkType, setNetworkType] = useState('network');
  const [showIdForm, setShowIdForm] = useState(false);
  const [idDocument, setIdDocument] = useState(null);
  const [isCreatingPatient, setIsCreatingPatient] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isVerifyingPolicy, setIsVerifyingPolicy] = useState(false);
  const [showInsuranceFields, setShowInsuranceFields] = useState(false);
  const [hasExtractedData, setHasExtractedData] = useState(false);

  // Form state for patient information
  const [patientForm, setPatientForm] = useState({
    fullName: '',
    dateOfBirth: new Date(1985, 2, 15),
    insuredId: '',
    contactNumber: '',
    address: '',
    insuranceType: '',
    coverageLimit: '',
  });

  const handleDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      if (!faceRegistrationId) {
        enqueueSnackbar('Please complete Face Registration first', { variant: 'warning' });
        return;
      }

      if (fileRejections.length > 0) {
        const error = fileRejections[0].errors[0];
        if (error.code === 'file-invalid-type') {
          enqueueSnackbar('Unsupported file format. Please upload PNG, JPG or PDF.', {
            variant: 'error',
          });
        } else if (error.code === 'file-too-large') {
          enqueueSnackbar('File is too large. Maximum size is 5MB.', { variant: 'error' });
        } else {
          enqueueSnackbar(error.message || 'File upload failed.', { variant: 'error' });
        }
        return;
      }
      const file = acceptedFiles[0];
      if (file) {
        const fileWithPreview = Object.assign(file, {
          preview: URL.createObjectURL(file),
        });
        setIdDocument(fileWithPreview);
        // Don't auto-show form - wait for button click
      }
    },
    [enqueueSnackbar, faceRegistrationId]
  );

  const handleDelete = useCallback(() => {
    if (idDocument?.preview) {
      URL.revokeObjectURL(idDocument.preview);
    }
    setIdDocument(null);
    // Close form if open when file is deleted
    setShowIdForm(false);
    setHasExtractedData(false);
  }, [idDocument]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf'],
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    multiple: false,
  });

  const optionCardSx = (selected) => ({
    p: 3,
    textAlign: 'center',
    borderRadius: 2,
    cursor: 'pointer',
    border: (themeVal) => `1px solid ${alpha(themeVal.palette.grey[500], 0.24)}`,
    ...(selected && {
      border: `2px solid ${theme.palette.primary.main}`,
      bgcolor: alpha(theme.palette.primary.main, 0.06),
    }),
    '&:hover': {
      bgcolor: alpha(theme.palette.primary.main, 0.04),
    },
  });

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h3">Patient Registration</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Register new patient with face recognition and ID verification
          </Typography>
        </Box>

        {/* Select Network Type */}
        {/* <Card sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2 }}>
            Select Network Type
          </Typography>

          <Grid container spacing={2}>
            <Grid xs={12} md={6}>
              <Box
                role="button"
                tabIndex={0}
                onClick={() => setNetworkType('network')}
                onKeyDown={() => setNetworkType('network')}
                sx={optionCardSx(networkType === 'network')}
              >
                <Typography variant="h6">Network Hospital</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Pre-approved healthcare provider
                </Typography>
              </Box>
            </Grid>

            <Grid xs={12} md={6}>
              <Box
                role="button"
                tabIndex={0}
                onClick={() => setNetworkType('nonNetwork')}
                onKeyDown={() => setNetworkType('nonNetwork')}
                sx={optionCardSx(networkType === 'nonNetwork')}
              >
                <Typography variant="h6">Non-Network Hospital</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Independent healthcare facility
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Card> */}

        {/* Actions */}
        <Grid container spacing={3}>
          {/* Face Recognition */}
          <Grid xs={12} md={6}>
            <Card sx={{ p: 3, borderRadius: 2, height: 1 }}>
              <Stack spacing={3} sx={{ height: 1 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: 'primary.main',
                    }}
                  >
                    <Iconify icon="eva:camera-outline" width={24} />
                  </Box>
                  <Box>
                    <Typography variant="h6">Face Recognition</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Biometric patient verification
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  sx={{
                    flexGrow: 1,
                    borderRadius: 2,
                    border: (themeVal) => `2px dashed ${alpha(themeVal.palette.grey[500], 0.32)}`,
                    bgcolor: alpha(theme.palette.grey[500], 0.04),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                  }}
                >
                  <Box
                    sx={{
                      width: 220,
                      height: 240,
                      borderRadius: 4,
                      border: (themeVal) =>
                        `3px solid ${alpha(themeVal.palette.primary.main, 0.35)}`,
                      bgcolor: alpha(theme.palette.common.white, 0.7),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      position: 'relative',
                      boxShadow: theme.customShadows?.z8,
                    }}
                  >
                    <Stack spacing={2} alignItems="center">
                      <Box
                        sx={{
                          width: 92,
                          height: 92,
                          borderRadius: '50%',
                          bgcolor: 'common.white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: theme.customShadows?.z8,
                          overflow: 'hidden',
                        }}
                      >
                        {faceRegistrationImage ? (
                          <Box
                            component="img"
                            src={`data:image/jpeg;base64,${faceRegistrationImage}`}
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <Iconify
                            icon={
                              faceRegistrationId
                                ? 'eva:checkmark-circle-2-fill'
                                : 'eva:camera-outline'
                            }
                            width={38}
                            sx={{ color: faceRegistrationId ? 'success.main' : 'text.disabled' }}
                          />
                        )}
                      </Box>

                      <Box>
                        <Typography
                          variant="body2"
                          sx={{
                            color: faceRegistrationId ? 'success.main' : 'text.primary',
                            fontWeight: faceRegistrationId ? 'fontWeightBold' : 'fontWeightRegular',
                          }}
                        >
                          {faceRegistrationId ? 'Face Registered' : 'Position face within frame'}
                        </Typography>
                        {/* <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {faceRegistrationId
                            ? `ID: ${faceRegistrationId}`
                            : 'Camera will detect face and login/register automatically'}
                        </Typography> */}
                      </Box>
                    </Stack>
                  </Box>
                </Box>

                <Button
                  fullWidth
                  size="large"
                  variant="contained"
                  startIcon={<Iconify icon="eva:camera-outline" />}
                  endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
                  sx={{ borderRadius: 2, py: 1.5 }}
                  onClick={() => navigate(paths.dashboard.claim.faceRecognition)}
                >
                  Start Face Recognition
                </Button>
              </Stack>
            </Card>
          </Grid>

          {/* Upload ID Document */}
          <Grid xs={12} md={6}>
            <Card sx={{ p: 3, borderRadius: 2, height: 1 }}>
              <Stack spacing={3} sx={{ height: 1 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(theme.palette.success.main, 0.1),
                      color: 'success.main',
                    }}
                  >
                    <Iconify icon="eva:cloud-upload-outline" width={24} />
                  </Box>
                  <Box>
                    <Typography variant="h6">Upload ID Document</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      National ID
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  {...getRootProps()}
                  onClickCapture={(e) => {
                    if (!faceRegistrationId) {
                      e.stopPropagation();
                      e.preventDefault();
                      enqueueSnackbar('Please complete Face Registration first', {
                        variant: 'warning',
                      });
                    }
                  }}
                  sx={{
                    flexGrow: 1,
                    borderRadius: 2,
                    border: (themeVal) =>
                      `2px dashed ${alpha(
                        isDragActive
                          ? themeVal.palette.success.main
                          : themeVal.palette.success.main,
                        isDragActive ? 1 : 0.7
                      )}`,
                    bgcolor: alpha(theme.palette.success.main, isDragActive ? 0.1 : 0.06),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: 3,
                    cursor: 'pointer',
                    transition: theme.transitions.create(['border-color', 'background-color'], {
                      duration: theme.transitions.duration.shortest,
                    }),
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <input {...getInputProps()} />
                  {idDocument ? (
                    <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center', width: 1 }}>
                      {idDocument.type?.startsWith('image/') ? (
                        <Box
                          component="img"
                          src={idDocument.preview}
                          alt="ID Document preview"
                          sx={{
                            maxWidth: '100%',
                            maxHeight: 200,
                            borderRadius: 2,
                            objectFit: 'contain',
                          }}
                        />
                      ) : (
                        <Box
                          sx={{
                            width: 70,
                            height: 70,
                            borderRadius: 2,
                            bgcolor: 'common.white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: theme.customShadows?.z8,
                          }}
                        >
                          <Iconify
                            icon="eva:file-text-outline"
                            width={34}
                            sx={{ color: 'success.main' }}
                          />
                        </Box>
                      )}
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {idDocument.name}
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete();
                        }}
                        startIcon={<Iconify icon="eva:trash-2-outline" width={16} />}
                      >
                        Remove
                      </Button>
                    </Stack>
                  ) : (
                    <Stack spacing={2} alignItems="center" sx={{ textAlign: 'center' }}>
                      <Box
                        sx={{
                          width: 70,
                          height: 70,
                          borderRadius: 2,
                          bgcolor: 'common.white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: theme.customShadows?.z8,
                        }}
                      >
                        <Iconify
                          icon="eva:cloud-upload-outline"
                          width={34}
                          sx={{ color: 'success.main' }}
                        />
                      </Box>

                      <Typography variant="body2">Click to upload or drag & drop</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        PNG, JPG or PDF (max. 5MB)
                      </Typography>
                    </Stack>
                  )}
                </Box>

                <LoadingButton
                  fullWidth
                  size="large"
                  color="success"
                  variant="contained"
                  startIcon={<Iconify icon="eva:cloud-upload-outline" />}
                  sx={{
                    borderRadius: 2,
                    py: 1.5,
                    boxShadow: `0 10px 18px ${alpha(theme.palette.success.main, 0.25)}`,
                  }}
                  loading={isUploading}
                  onClick={async () => {
                    if (idDocument) {
                      try {
                        setIsUploading(true);
                        const formData = new FormData();
                        formData.append('file', idDocument);

                        const response = await verifyDocument(formData);
                        const extractedData = response?.data || response || {};

                        const parsedDob = extractedData.date_of_birth
                          ? (() => {
                              const value = extractedData.date_of_birth.trim();
                              const parsedDate =
                                value.includes('/')
                                  ? parse(value, 'dd/MM/yyyy', new Date())
                                  : parse(value, 'yyyy-MM-dd', new Date());
                              return isValid(parsedDate) ? parsedDate : null;
                            })()
                          : null;

                        setPatientForm((prev) => ({
                          ...prev,
                          fullName: extractedData.full_name || prev.fullName,
                          dateOfBirth: parsedDob || prev.dateOfBirth,
                          address: extractedData.place_of_birth || prev.address,
                        }));

                        enqueueSnackbar('Document verified successfully', { variant: 'success' });
                        setShowIdForm(true);
                        setHasExtractedData(true);
                      } catch (error) {
                        console.error('Document extraction failed:', error);

                        const errorMessage =
                          error?.status === 'failed'
                            ? error?.error || error?.detail || 'Failed to extract data from document'
                            : error?.error?.message ||
                              error?.message ||
                              error?.detail ||
                              'Failed to extract data from document';

                        enqueueSnackbar(errorMessage, {
                          variant: 'error',
                        });
                        setShowIdForm(true);
                      } finally {
                        setIsUploading(false);
                      }
                    }
                  }}
                  disabled={!idDocument || hasExtractedData}
                >
                  Upload ID Document
                </LoadingButton>
              </Stack>
            </Card>
          </Grid>
        </Grid>

        <Collapse in={showIdForm} timeout="auto" unmountOnExit>
          <Card
            sx={{
              mt: 3,
              p: { xs: 2.5, sm: 3 },
              borderRadius: 2,
              border: (themeVal) => `1px solid ${alpha(themeVal.palette.success.main, 0.45)}`,
              bgcolor: alpha(theme.palette.success.main, 0.03),
            }}
          >
            <Stack spacing={3}>
              <Stack
                direction="row"
                alignItems="flex-start"
                justifyContent="space-between"
                spacing={2}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(theme.palette.success.main, 0.12),
                      color: 'success.main',
                      flexShrink: 0,
                    }}
                  >
                    <Iconify icon="eva:person-outline" width={20} />
                  </Box>

                  <Box>
                    <Typography variant="h6">Auto-Populated Patient Information</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Data extracted from ID document
                    </Typography>
                  </Box>
                </Stack>

                <Chip
                  size="small"
                  label="Auto-saved"
                  icon={
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: 'success.main',
                        ml: 0.6,
                      }}
                    />
                  }
                  sx={{
                    alignSelf: 'flex-start',
                    bgcolor: alpha(theme.palette.success.main, 0.1),
                    color: 'success.main',
                    fontWeight: 600,
                    '& .MuiChip-icon': { mr: 0, color: 'inherit' },
                  }}
                />
              </Stack>

              <Grid container spacing={2.5}>
                <Grid xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    value={patientForm.fullName}
                    onChange={(e) => setPatientForm({ ...patientForm, fullName: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify
                            icon="eva:person-outline"
                            width={18}
                            sx={{ color: 'text.secondary' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid xs={12} md={6}>
                  <DatePicker
                    label="Date of Birth"
                    format="dd/MM/yyyy"
                    value={patientForm.dateOfBirth}
                    onChange={(newValue) => {
                      setPatientForm({ ...patientForm, dateOfBirth: newValue });
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        InputProps: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Iconify
                                icon="eva:calendar-outline"
                                width={18}
                                sx={{ color: 'text.secondary' }}
                              />
                            </InputAdornment>
                          ),
                        },
                      },
                    }}
                  />
                </Grid>

                <Grid xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Insurer Id"
                    value={patientForm.insuredId}
                    onChange={(e) => setPatientForm({ ...patientForm, insuredId: e.target.value })}
                    placeholder="Enter Insurer Id"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify
                            icon="eva:credit-card-outline"
                            width={18}
                            sx={{ color: 'text.secondary' }}
                          />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <LoadingButton
                            size="small"
                            variant="contained"
                            loading={isVerifyingPolicy}
                            onClick={async () => {
                              if (!patientForm.insuredId?.trim()) {
                                enqueueSnackbar('Please enter an Insurer Id', { variant: 'error' });
                                return;
                              }

                              try {
                                setIsVerifyingPolicy(true);

                                // 1. Login to get token
                                let apaToken = '';
                                try {
                                  const loginResponse = await axios.post(
                                    `${process.env.REACT_APP_APAEASY_API}/login`,
                                    {
                                      username: 'APA',
                                      password: '123456',
                                    }
                                  );
                                  apaToken = loginResponse.data?.token;
                                  if (apaToken) {
                                    sessionStorage.setItem('apa_token', apaToken);
                                  } else {
                                    throw new Error('No token received from login API');
                                  }
                                } catch (error) {
                                  console.error('APA Login failed:', error);
                                  enqueueSnackbar(
                                    'Failed to authenticate with health info service',
                                    {
                                      variant: 'error',
                                    }
                                  );
                                  setIsVerifyingPolicy(false);
                                  return;
                                }

                                // 2. Call health/InsuredDetail
                                try {
                                  const insuredResponse = await axios.post(
                                    `${process.env.REACT_APP_APAEASY_API}/health/InsuredDetail`,
                                    {
                                      insured_id: patientForm.insuredId.trim(),
                                    },
                                    {
                                      headers: {
                                        Authorization: `Bearer ${apaToken}`,
                                      },
                                    }
                                  );

                                  const insuredData = insuredResponse.data;
                                  // Handle array response
                                  const insuredDetails = Array.isArray(insuredData)
                                    ? insuredData[0]
                                    : insuredData;

                                  if (insuredDetails) {
                                    // Prepare updates from insured details
                                    const updates = {
                                      fullName: insuredDetails.c_name || patientForm.fullName,
                                      // Parse date: 1983-07-01
                                      dateOfBirth: insuredDetails.c_dob
                                        ? parse(insuredDetails.c_dob, 'yyyy-MM-dd', new Date())
                                        : patientForm.dateOfBirth,
                                      contactNumber:
                                        insuredDetails.c_tel || patientForm.contactNumber,
                                      address: insuredDetails.c_address || patientForm.address,
                                    };

                                    let insuranceType = '';
                                    let coverageLimit = '';

                                    // 3. Call health/coverage if policy_id is available
                                    if (insuredDetails.policy_id) {
                                      try {
                                        const coverageResponse = await axios.post(
                                          `${process.env.REACT_APP_APAEASY_API}/health/coverage`,
                                          {
                                            policy_id: insuredDetails.policy_id,
                                          },
                                          {
                                            headers: {
                                              Authorization: `Bearer ${apaToken}`,
                                            },
                                          }
                                        );

                                        const coverageData = coverageResponse.data;
                                        const coverageItems = Array.isArray(coverageData)
                                          ? coverageData
                                          : [coverageData];

                                        if (coverageItems.length > 0) {
                                          const ipdCoverage =
                                            coverageItems.find(
                                              (item) => item.cover_type === 'IPD'
                                            ) || coverageItems[0];

                                          const uniqueTypes = [
                                            ...new Set(
                                              coverageItems.map((item) => item.cover_type)
                                            ),
                                          ];

                                          const coverTypeMap = {
                                            LIFE: 'Life Insurance (LIFE)',
                                            PA: 'Personal Accident (PA)',
                                            IPD: 'Hospitalisation Benefits (IPD)',
                                            OPD: 'Outpatient (OPD)',
                                            EXT: 'Extension Cover (EXT)',
                                            CP: 'Health Checkups (CP)',
                                            DC: 'Dental Treatment Care (DC)',
                                            FN: 'Plan Fitness (FN)',
                                            OC: 'Optical Care (OC)',
                                            MT: 'Plan Maternity (MT)',
                                            IV: 'Influenza Vaccine (IV)',
                                          };

                                          const typeNames = uniqueTypes
                                            .map((type) => coverTypeMap[type] || type)
                                            .filter(Boolean);
                                          insuranceType = typeNames.join(', ');

                                          setShowInsuranceFields(true);
                                        }
                                      } catch (err) {
                                        console.error('Coverage details fetch failed', err);
                                        // Continue without coverage info if failed
                                      }

                                      // 4. Call health/info to get Total_premium -> coverageLimit
                                      try {
                                        const policyInfoResponse = await axios.post(
                                          `${process.env.REACT_APP_APAEASY_API}/health/info`,
                                          {
                                            policy_id: insuredDetails.policy_id,
                                          },
                                          {
                                            headers: {
                                              Authorization: `Bearer ${apaToken}`,
                                            },
                                          }
                                        );

                                        const policyInfoData = policyInfoResponse.data;
                                        const policyInfo = Array.isArray(policyInfoData)
                                          ? policyInfoData[0]
                                          : policyInfoData;

                                        if (policyInfo?.Total_premium != null) {
                                          coverageLimit = String(policyInfo.Total_premium);
                                        }
                                      } catch (err) {
                                        console.error('Policy info fetch failed', err);
                                        // Continue without coverage limit if failed
                                      }
                                    }

                                    setPatientForm((prev) => ({
                                      ...prev,
                                      ...updates,
                                      insuranceType: insuranceType || prev.insuranceType,
                                      coverageLimit: coverageLimit || prev.coverageLimit,
                                    }));

                                    enqueueSnackbar('Patient details verified', {
                                      variant: 'success',
                                    });
                                  } else {
                                    enqueueSnackbar('No patient found with this Insurer Id', {
                                      variant: 'warning',
                                    });
                                  }
                                } catch (error) {
                                  console.error('Insured Detail API Error:', error);
                                  enqueueSnackbar(
                                    error?.response?.data?.message ||
                                      'Failed to fetch insured details',
                                    { variant: 'error' }
                                  );
                                }
                              } catch (error) {
                                console.error('Verification error:', error);
                                enqueueSnackbar('Failed to verify', { variant: 'error' });
                              } finally {
                                setIsVerifyingPolicy(false);
                              }
                            }}
                            sx={{ minWidth: 100 }}
                          >
                            Verify
                          </LoadingButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Contact Number"
                    value={patientForm.contactNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      setPatientForm({ ...patientForm, contactNumber: value });
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify
                            icon="eva:phone-outline"
                            width={18}
                            sx={{ color: 'text.secondary' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                <Grid xs={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    value={patientForm.address}
                    onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify
                            icon="eva:pin-outline"
                            width={18}
                            sx={{ color: 'text.secondary' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>

                {showInsuranceFields && (
                  <>
                    <Grid xs={12}>
                      <TextField
                        fullWidth
                        label="Insurance Type"
                        value={patientForm.insuranceType}
                        onChange={(e) =>
                          setPatientForm({ ...patientForm, insuranceType: e.target.value })
                        }
                        placeholder="Insurance Types"
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Iconify
                                icon="eva:shield-outline"
                                width={18}
                                sx={{ color: 'text.secondary' }}
                              />
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Grid>
                  </>
                )}

                <Grid xs={12}>
                  <LoadingButton
                    fullWidth
                    size="large"
                    variant="contained"
                    startIcon={<Iconify icon="eva:credit-card-outline" />}
                    endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
                    sx={{
                      mt: 0.5,
                      borderRadius: 2,
                      py: 1.6,
                      backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`,
                      boxShadow: theme.customShadows?.z8,
                      '&:hover': {
                        backgroundImage: `linear-gradient(90deg, ${theme.palette.primary.dark}, ${theme.palette.success.dark})`,
                      },
                    }}
                    loading={isCreatingPatient}
                    onClick={async () => {
                      try {
                        setIsCreatingPatient(true);

                        // Validate required fields
                        if (!faceRegistrationId) {
                          setIsCreatingPatient(false);
                          enqueueSnackbar('Face Registration is required', { variant: 'error' });
                          return;
                        }
                        if (!patientForm.insuredId?.trim()) {
                          setIsCreatingPatient(false);
                          enqueueSnackbar('Insurer Id is required', { variant: 'error' });
                          return;
                        }
                        if (!patientForm.insuranceType?.trim()) {
                          setIsCreatingPatient(false);
                          enqueueSnackbar(
                            'Insurance Type is required. Please verify the policy first.',
                            { variant: 'error' }
                          );
                          return;
                        }

                        // Format date of birth properly
                        let formattedDateOfBirth = '';
                        let dobShort = '';
                        let dobLong = '';

                        if (
                          patientForm.dateOfBirth instanceof Date &&
                          !isNaN(patientForm.dateOfBirth)
                        ) {
                          formattedDateOfBirth = format(patientForm.dateOfBirth, 'yyyy-MM-dd');
                          dobShort = format(patientForm.dateOfBirth, 'dd/MM/yyyy');
                          const age =
                            new Date().getFullYear() - patientForm.dateOfBirth.getFullYear();
                          const monthDiff =
                            new Date().getMonth() - patientForm.dateOfBirth.getMonth();
                          const actualAge =
                            monthDiff < 0 ||
                            (monthDiff === 0 &&
                              new Date().getDate() < patientForm.dateOfBirth.getDate())
                              ? age - 1
                              : age;
                          dobLong = `${format(
                            patientForm.dateOfBirth,
                            'dd MMMM yyyy'
                          )} (Age: ${actualAge})`;
                        } else if (typeof patientForm.dateOfBirth === 'string') {
                          formattedDateOfBirth = patientForm.dateOfBirth;
                          dobShort = patientForm.dateOfBirth;
                          dobLong = patientForm.dateOfBirth;
                        }

                        // Extract annual limit from coverage limit string - REMOVED
                        let annualLimit = 0;

                        const rawInsuredId = patientForm.insuredId.trim();
                        const policyNumStr = rawInsuredId.split('-')[0];

                        const payload = {
                          fullName: patientForm.fullName || '',
                          dateOfBirth: formattedDateOfBirth || patientForm.dateOfBirth || '',
                          insuredId: rawInsuredId,
                          policyNumber: policyNumStr,
                          contactNumber: patientForm.contactNumber || '',
                          address: patientForm.address || '',
                          insuranceType: patientForm.insuranceType.trim(),
                          networkType: networkType,
                          coverageLimit: patientForm.coverageLimit || '',
                          memberSince: format(new Date(), 'MMM yyyy'), // Current month/year
                          validUntil: '31 Dec 2024', // Can be made dynamic based on policy
                          faceId: sessionStorage.getItem('FACE_REGISTRATION_ID') || '',
                        };

                        const result = await createPatient(payload);
                        const saved = result?.patient;
                        const token = result?.patientToken;
                        if (token) {
                          sessionStorage.setItem('patientToken', token);
                        } else if (saved?._id) {
                          sessionStorage.setItem('patientToken', saved._id);
                        }

                        // Keep a copy for the card screen — the card reads this; clearing session before navigate removed the photo from print/PDF
                        const faceImageForCard = sessionStorage.getItem('FACE_REGISTRATION_IMAGE');

                        // Clear face registration data from session storage
                        sessionStorage.removeItem('FACE_REGISTRATION_ID');
                        sessionStorage.removeItem('FACE_REGISTRATION_IMAGE');

                        // Map backend shape -> patient card view shape with all fields
                        const patientForCard = {
                          faceImage: faceImageForCard || undefined,
                          name: saved?.fullName || payload.fullName,
                          insuredId: saved?.insuredId || payload.insuredId,
                          policyNumber: saved?.policyNumber || payload.policyNumber,
                          dobShort:
                            dobShort ||
                            (saved?.dateOfBirth
                              ? format(new Date(saved.dateOfBirth), 'dd/MM/yyyy')
                              : '15/03/1985'),
                          dobLong:
                            dobLong ||
                            saved?.dateOfBirth ||
                            payload.dateOfBirth ||
                            '15 March 1985 (Age: 39)',
                          memberSince: saved?.memberSince || payload.memberSince,
                          coverageType:
                            saved?.insuranceType ||
                            payload.insuranceType ||
                            'Premium Health Coverage',
                          coverageLimitShort: '',
                          contact: saved?.contactNumber || payload.contactNumber || '',
                          address:
                            (saved?.address || payload.address || '')?.split(', ').join('\n') ||
                            payload.address ||
                            '',
                          validUntil: saved?.validUntil || payload.validUntil,
                          annualLimit: annualLimit,
                          usedThisYear: 0,
                          // Include all saved fields for reference
                          _id: saved?._id,
                          fullName: saved?.fullName || payload.fullName,
                          dateOfBirth: saved?.dateOfBirth || payload.dateOfBirth,
                          insuranceType: saved?.insuranceType || payload.insuranceType,
                          coverageLimit: saved?.coverageLimit || payload.coverageLimit || '',
                        };

                        navigate(paths.dashboard.claim.patientCardGenerated, {
                          state: { patient: patientForCard },
                        });
                      } catch (error) {
                        console.error(error);
                        let message =
                          typeof error === 'string'
                            ? error
                            : error?.error?.message ||
                              error?.message ||
                              'Failed to register patient';

                        if (
                          message.includes('E11000') ||
                          message.toLowerCase().includes('duplicate key')
                        ) {
                          message =
                            'Patient with this Insurer Id or contact info is already registered.';
                        }

                        enqueueSnackbar(message, { variant: 'error' });
                      } finally {
                        setIsCreatingPatient(false);
                      }
                    }}
                  >
                    Generate Digital Patient Card
                  </LoadingButton>
                </Grid>
              </Grid>
            </Stack>
          </Card>
        </Collapse>
      </Stack>
    </Container>
  );
}
