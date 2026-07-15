import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
// @mui
import Grid from '@mui/material/Unstable_Grid2';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha, useTheme } from '@mui/material/styles';
import LoadingButton from '@mui/lab/LoadingButton';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
// components
import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';
import { bgGradient } from 'src/theme/css';
// routes
import { paths } from 'src/routes/paths';
// api
import { uploadPatientDocuments } from 'src/api/patient-documents';
import { useGetPatient, createNewClaimForPatient } from 'src/api/patients';
import axios from 'src/utils/axios';

const CLAIMS_UPLOAD_BASE =
  process.env.REACT_APP_DOC_AI_PROCESSING_API || process.env.REACT_APP_HOST_API || '';

// ----------------------------------------------------------------------

const getBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve(reader.result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });

const mapDocType = (key) => {
  const map = {
    medicalInvoice: 'medical_invoice',
    prescription: 'prescription',
    medicalReports: 'medical_report',
    dischargeSummary: 'discharge_summary',
    labTestResults: 'lab_test_result',
    bankAccountDetails: 'bank_details',
  };
  return map[key] || key;
};

// ----------------------------------------------------------------------

function UploadDropzone({
  color,
  helper,
  onDrop,
  onReject,
  accept,
  multiple = false,
  disabled = false,
  maxSize,
  selectedFiles = [],
  onRemoveFile,
}) {
  const theme = useTheme();
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles, fileRejections) => {
      if (acceptedFiles?.length) onDrop(acceptedFiles);
      if (fileRejections?.length) onReject?.(fileRejections);
    },
    accept,
    multiple,
    maxSize,
    disabled,
  });

  const hasFiles = selectedFiles && selectedFiles.length > 0;

  return (
    <Box
      {...getRootProps()}
      sx={{
        borderRadius: 2,
        outline: 'none',
        cursor: disabled ? 'default' : 'pointer',
        border: (themeVal) => `2px dashed ${alpha(themeVal.palette.grey[500], 0.32)}`,
        bgcolor: alpha(theme.palette.grey[500], 0.03),
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: hasFiles ? 'flex-start' : 'center',
        minHeight: 170,
        transition: theme.transitions.create(['border-color', 'background-color'], {
          duration: theme.transitions.duration.shortest,
        }),
        ...(isDragActive && {
          bgcolor: alpha(theme.palette.primary.main, 0.05),
          borderColor: alpha(theme.palette.primary.main, 0.4),
        }),
        ...(disabled && {
          opacity: 0.6,
          pointerEvents: 'none',
        }),
      }}
    >
      <input {...getInputProps()} />

      {hasFiles ? (
        <Stack spacing={2} sx={{ width: 1 }}>
          <Stack spacing={1} sx={{ width: 1, maxHeight: 200, overflowY: 'auto' }}>
            {selectedFiles.map((file, index) => (
              <Box
                key={index}
                sx={{
                  p: 1.5,
                  borderRadius: 1.5,
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  sx={{ flex: 1, minWidth: 0 }}
                >
                  <Iconify
                    icon="eva:file-outline"
                    width={20}
                    sx={{ color: 'primary.main', flexShrink: 0 }}
                  />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="body2" noWrap sx={{ fontSize: '0.875rem' }}>
                      {file.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {formatFileSize(file.size)}
                    </Typography>
                  </Box>
                </Stack>
                {onRemoveFile && (
                  <IconButton
                    size="small"
                    sx={{ color: 'text.secondary', flexShrink: 0 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(index);
                    }}
                  >
                    <Iconify icon="eva:close-fill" width={16} />
                  </IconButton>
                )}
              </Box>
            ))}
          </Stack>
          <Stack spacing={0.5} alignItems="center" sx={{ textAlign: 'center' }}>
            <Iconify icon="eva:plus-circle-outline" width={24} sx={{ color: alpha(color, 0.6) }} />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {helper || 'Click to add more files or drag & drop'}
            </Typography>
          </Stack>
        </Stack>
      ) : (
        <Stack spacing={1} alignItems="center" sx={{ textAlign: 'center' }}>
          <Iconify icon="eva:cloud-upload-outline" width={34} sx={{ color: alpha(color, 0.6) }} />
          <Typography variant="body2">Click to upload or drag & drop</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {helper}
          </Typography>
        </Stack>
      )}
    </Box>
  );
}

function DocumentCardHeader({ title, subtitle, icon, tint, rightIcon }) {
  const theme = useTheme();
  const tintColor = tint || theme.palette.grey[500];

  return (
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(tintColor, 0.12),
            color: tintColor,
          }}
        >
          <Iconify icon={icon} width={24} />
        </Box>

        <Box>
          <Typography variant="subtitle1">{title}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        </Box>
      </Stack>

      {rightIcon && (
        <IconButton size="small" sx={{ color: 'text.disabled' }}>
          <Iconify icon={rightIcon} width={18} />
        </IconButton>
      )}
    </Stack>
  );
}

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${kb.toFixed(0)} KB`;
}

function DocumentUploadCard({
  doc,
  state,
  onPickFile,
  onReject,
  onRemove,
  onRemoveFile,
  accept,
  multiple,
}) {
  const theme = useTheme();
  const files = state.files || [];
  const firstFile = files[0] || null;

  if (state.status === 'done' || files.length > 0) {
    return (
      <Card
        sx={{
          p: 3,
          borderRadius: 2,
          height: 1,
          border: `1px solid ${alpha(theme.palette.success.main, 0.8)}`,
          boxShadow: theme.customShadows?.z8,
        }}
      >
        <Stack spacing={3} sx={{ height: 1 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: alpha(theme.palette.success.main, 0.12),
                  color: 'success.main',
                }}
              >
                <Iconify icon={doc.icon} width={24} />
              </Box>
              <Box>
                <Typography variant="subtitle1">{doc.title}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {files.length} file{files.length !== 1 ? 's' : ''} uploaded
                </Typography>
              </Box>
            </Stack>

            <Iconify icon="eva:checkmark-circle-2-fill" width={22} sx={{ color: 'success.main' }} />
          </Stack>

          <Stack spacing={1.5} sx={{ maxHeight: 200, overflowY: 'auto' }}>
            {files.map((file, index) => (
              <Box
                key={index}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.success.main, 0.08),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  minWidth: 0,
                }}
              >
                <Stack
                  direction="row"
                  spacing={2}
                  alignItems="center"
                  sx={{ minWidth: 0, flex: 1 }}
                >
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: theme.palette.success.main,
                      color: 'common.white',
                      flexShrink: 0,
                    }}
                  >
                    <Iconify icon={doc.icon} width={22} />
                  </Box>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle2" noWrap sx={{ maxWidth: '100%' }}>
                      {file.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
                      {formatFileSize(file.size) || '—'}
                    </Typography>
                  </Box>
                </Stack>

                {onRemoveFile && (
                  <IconButton
                    size="small"
                    sx={{ color: 'text.secondary' }}
                    onClick={() => onRemoveFile(index)}
                  >
                    <Iconify icon="eva:close-fill" width={18} />
                  </IconButton>
                )}
              </Box>
            ))}
          </Stack>

          {multiple && (
            <UploadDropzone
              color={theme.palette.primary.main}
              helper="Add more files"
              accept={accept}
              multiple={multiple}
              maxSize={10 * 1024 * 1024}
              onDrop={onPickFile}
              onReject={onReject}
            />
          )}

          {files.length > 1 && (
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={onRemove}
                startIcon={<Iconify icon="eva:trash-2-outline" width={18} />}
              >
                Remove All
              </Button>
            </Stack>
          )}

          <Box sx={{ flexGrow: 1 }} />
        </Stack>
      </Card>
    );
  }

  // empty
  return (
    <Card sx={{ p: 3, borderRadius: 2, height: 1 }}>
      <Stack spacing={3} sx={{ height: 1 }}>
        <DocumentCardHeader
          title={doc.title}
          subtitle={doc.subtitle}
          icon={doc.icon}
          tint={theme.palette.grey[600]}
          rightIcon="eva:info-outline"
        />

        <UploadDropzone
          color={theme.palette.grey[700]}
          helper={doc.helper}
          accept={accept}
          multiple={multiple}
          maxSize={10 * 1024 * 1024}
          onDrop={onPickFile}
          onReject={onReject}
        />

        <Box sx={{ flexGrow: 1 }} />
      </Stack>
    </Card>
  );
}

// ----------------------------------------------------------------------

export default function DocumentCollectionView() {
  const theme = useTheme();
  const settings = useSettingsContext();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  const patientSessionId = sessionStorage.getItem('patientToken');
  const { patient: fetchedPatient, patientLoading: isLoadingPatient, mutatePatient } =
    useGetPatient(patientSessionId);
  const patientData = fetchedPatient;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreatingClaim, setIsCreatingClaim] = useState(false);
  const hasHandledNewClaimRef = useRef(false);
  const isNewClaimFlowRef = useRef(searchParams.get('newClaim') === '1');
  const isReuploadFlow = searchParams.get('reupload') === '1';

  useEffect(() => {
    const shouldCreateNewClaim = searchParams.get('newClaim') === '1';
    if (!shouldCreateNewClaim || hasHandledNewClaimRef.current || !patientData?.patientId) return;

    hasHandledNewClaimRef.current = true;
    const createClaim = async () => {
      try {
        setIsCreatingClaim(true);
        const result = await createNewClaimForPatient(patientData.patientId);
        const createdClaim = result?.claim;
        if (createdClaim?._id) {
          enqueueSnackbar(`New claim created: ${createdClaim.claimId || createdClaim._id}`, {
            variant: 'success',
          });
          mutatePatient?.();
        } else {
          enqueueSnackbar('New claim created successfully', { variant: 'success' });
          mutatePatient?.();
        }
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('newClaim');
        setSearchParams(nextParams, { replace: true });
      } catch (error) {
        console.error(error);
        const message =
          typeof error === 'string'
            ? error
            : error?.error?.message || error?.message || 'Failed to create new claim';
        enqueueSnackbar(message, { variant: 'error' });
      } finally {
        setIsCreatingClaim(false);
      }
    };

    createClaim();
  }, [enqueueSnackbar, mutatePatient, patientData?.patientId, searchParams, setSearchParams]);

  const handleDropRejected = useCallback(
    (docTitle, fileRejections) => {
      const first = fileRejections?.[0];
      const err = first?.errors?.[0];
      const code = err?.code;

      let message = `Failed to add ${docTitle}`;
      if (code === 'file-too-large') message = `${docTitle}: File too large (max 10MB)`;
      else if (code === 'file-invalid-type') message = `${docTitle}: Unsupported file type`;
      else if (err?.message) message = `${docTitle}: ${err.message}`;

      enqueueSnackbar(message, { variant: 'error' });
    },
    [enqueueSnackbar]
  );

  const docConfigs = useMemo(
    () => [
      {
        key: 'medicalInvoice',
        title: 'Medical Invoice',
        subtitle: 'PDF, JPG, PNG (max 10MB)',
        helper: 'Supports multiple files',
        icon: 'eva:file-text-outline',
        multiple: true,
      },
      {
        key: 'prescription',
        title: 'Prescription',
        subtitle: 'PDF, JPG, PNG (max 10MB)',
        helper: 'Supports multiple files',
        icon: 'eva:file-outline',
        multiple: true,
      },
      {
        key: 'medicalReports',
        title: 'Medical Reports',
        subtitle: 'PDF, JPG, PNG (max 10MB)',
        helper: 'Supports multiple files',
        icon: 'eva:file-outline',
        multiple: true,
      },
      {
        key: 'dischargeSummary',
        title: 'Discharge Summary',
        subtitle: 'PDF, JPG, PNG (max 10MB)',
        helper: 'Supports multiple files',
        icon: 'eva:file-outline',
        multiple: true,
      },

      {
        key: 'labTestResults',
        title: 'Lab Test Results',
        subtitle: 'PDF, JPG, PNG (max 10MB)',
        helper: 'CBC, Urine, X-ray, Ultrasound, etc.',
        icon: 'eva:file-text-outline',
        multiple: true,
      },
      {
        key: 'bankAccountDetails',
        title: 'Bank Account Details',
        subtitle: 'PDF, JPG, PNG (max 10MB)',
        helper: 'Supports multiple files',
        icon: 'eva:file-text-outline',
        multiple: false,
      },
    ],
    []
  );

  const acceptDocs = useMemo(
    () => ({
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    }),
    []
  );

  const [docs, setDocs] = useState(() => ({
    medicalInvoice: { status: 'empty', progress: 0, files: [] },
    prescription: { status: 'empty', progress: 0, files: [] },
    medicalReports: { status: 'empty', progress: 0, files: [] },
    dischargeSummary: { status: 'empty', progress: 0, files: [] },
    labTestResults: { status: 'empty', progress: 0, files: [] },
    bankAccountDetails: { status: 'empty', progress: 0, files: [] },
  }));

  // Pre-populate docs from existing patient documents once patient loads
  useEffect(() => {
    // When coming from "Create New Claim", always start with a clean upload form.
    if (isNewClaimFlowRef.current) return;
    if (!fetchedPatient?.documents?.length) return;

    const newDocs = {
      medicalInvoice: { status: 'empty', progress: 0, files: [] },
      prescription: { status: 'empty', progress: 0, files: [] },
      medicalReports: { status: 'empty', progress: 0, files: [] },
      dischargeSummary: { status: 'empty', progress: 0, files: [] },
      labTestResults: { status: 'empty', progress: 0, files: [] },
      bankAccountDetails: { status: 'empty', progress: 0, files: [] },
    };

    const base64ToFile = (data, filename, mimeType) => {
      try {
        const base64Data = data?.$binary?.base64 || data;
        const byteString = window.atob(base64Data);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i += 1) {
          ia[i] = byteString.charCodeAt(i);
        }
        return new File([ab], filename, { type: mimeType });
      } catch (err) {
        console.error('Error converting base64 to file:', err);
        return null;
      }
    };

    fetchedPatient.documents.forEach((doc) => {
      if (newDocs[doc.docKey] && doc.data) {
        const file = base64ToFile(doc.data, doc.originalName, doc.mimeType);
        if (file) {
          newDocs[doc.docKey].files.push(file);
          newDocs[doc.docKey].status = 'done';
          newDocs[doc.docKey].progress = 100;
        }
      }
    });

    setDocs(newDocs);
  }, [fetchedPatient]);

  const totalDocs = docConfigs.length;
  const uploadedCount = Object.values(docs).filter((d) => d.files && d.files.length > 0).length;
  const progress = Math.round((uploadedCount / totalDocs) * 100);

  // Generate claim ID from patient ID or use timestamp
  const claimId = useMemo(() => {
    if (patientData?.claimId) {
      return patientData.claimId;
    }
    if (patientData?._id) {
      // Generate claim ID from patient ID and current date
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const patientIdShort = patientData._id.slice(-6).toUpperCase();
      return `CLM-${dateStr.slice(2)}-${patientIdShort}`;
    }
    return 'CLM-2024-0000';
  }, [patientData?.claimId, patientData?._id]);

  // Determine claim type from insurance type
  const claimType = useMemo(() => {
    if (!patientData?.insuranceType) return 'IPD - Hospitalization';

    const insuranceType = patientData.insuranceType.toLowerCase();
    if (insuranceType.includes('ipd') || insuranceType.includes('inpatient')) {
      return 'IPD - Hospitalization';
    }
    if (insuranceType.includes('opd') || insuranceType.includes('outpatient')) {
      return 'OPD - Outpatient';
    }
    if (insuranceType.includes('surgical') || insuranceType.includes('surgery')) {
      return 'IPD - Surgical Procedure';
    }
    return 'IPD - Hospitalization'; // default
  }, [patientData?.insuranceType]);

  const claimInfo = useMemo(
    () => [
      { label: 'Claim ID', value: claimId },
      { label: 'Patient Name', value: patientData?.fullName || 'N/A' },
      { label: 'Policy Number', value: patientData?.policyNumber || 'N/A' },
      { label: 'Claim Type', value: patientData?.insuranceType || 'N/A', link: true },
    ],
    [claimId, patientData?.fullName, patientData?.policyNumber, claimType]
  );

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h3">Document Collection</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
            Upload required documents for claim processing
          </Typography>
        </Box>

        {isReuploadFlow && (
          <Card
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.warning.main, 0.6)}`,
              bgcolor: alpha(theme.palette.warning.main, 0.08),
            }}
          >
            <Typography variant="subtitle2" sx={{ color: 'warning.dark', mb: 0.5 }}>
              Reupload Required
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              This claim was rejected in approval workflow. Reupload corrected documents to restart
              the process from AI Processing.
            </Typography>
          </Card>
        )}

        {/* Progress */}
        <Card
          sx={{
            p: 3,
            borderRadius: 2,
            ...bgGradient({
              direction: '135deg',
              startColor: '#2371f7',
              endColor: theme.palette.success.main,
            }),
            color: 'common.white',
            boxShadow: theme.customShadows?.z16,
          }}
        >
          <Typography variant="h6">Document Upload Progress</Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
            {uploadedCount} of {totalDocs} documents uploaded
          </Typography>

          <Box sx={{ mt: 2 }}>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{
                height: 10,
                borderRadius: 999,
                bgcolor: alpha(theme.palette.common.white, 0.25),
                '& .MuiLinearProgress-bar': {
                  borderRadius: 999,
                  bgcolor: 'common.white',
                },
              }}
            />
          </Box>
        </Card>

        {/* Claim Information */}
        <Card sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Claim Information
          </Typography>

          {isLoadingPatient ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
              <LinearProgress sx={{ flex: 1 }} />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Loading patient data...
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {claimInfo.map((item) => (
                <Grid key={item.label} xs={12} sm={6} md={3}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {item.label}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      mt: 0.5,
                      overflowWrap: 'break-word',
                      wordBreak: 'break-word',
                      maxWidth: '100%',
                      ...(item.link && {
                        color: 'primary.main',
                      }),
                    }}
                  >
                    {item.value}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          )}
        </Card>

        {/* Document cards */}
        <Grid container spacing={3}>
          {docConfigs.map((doc) => (
            <Grid key={doc.key} xs={12} md={6}>
              <DocumentUploadCard
                doc={doc}
                state={docs[doc.key]}
                accept={acceptDocs}
                multiple={doc.multiple}
                onPickFile={(newFiles) => {
                  const picked = Array.isArray(newFiles) ? newFiles : [];
                  if (!picked.length) return;

                  setDocs((prev) => {
                    const current = prev[doc.key];
                    const existingFiles = current?.files || [];
                    const allFiles = [...existingFiles, ...picked];

                    // Directly set to done state
                    return {
                      ...prev,
                      [doc.key]: { status: 'done', progress: 100, files: allFiles },
                    };
                  });
                }}
                onReject={(rejections) => handleDropRejected(doc.title, rejections)}
                onRemove={() => {
                  setDocs((prev) => ({
                    ...prev,
                    [doc.key]: { status: 'empty', progress: 0, files: [] },
                  }));
                }}
                onRemoveFile={(index) => {
                  setDocs((prev) => {
                    const current = prev[doc.key];
                    const files = current?.files || [];
                    const newFiles = files.filter((_, i) => i !== index);

                    if (newFiles.length === 0) {
                      return {
                        ...prev,
                        [doc.key]: { status: 'empty', progress: 0, files: [] },
                      };
                    }

                    return {
                      ...prev,
                      [doc.key]: { ...current, files: newFiles },
                    };
                  });
                }}
              />
            </Grid>
          ))}
        </Grid>

        {/* Additional Notes */}
        {/* <Card sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Additional Notes (Optional)
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={4}
            placeholder="Add any additional information about the claim..."
          />
        </Card> */}

        {/* Bottom actions */}
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
          {/* <Button color="inherit" sx={{ alignSelf: { xs: 'flex-start', md: 'center' } }}>
            Switch to Patient Portal
          </Button> */}

          <LoadingButton
            fullWidth
            size="large"
            variant="contained"
            disabled={uploadedCount !== totalDocs || isCreatingClaim}
            endIcon={<Iconify icon="eva:arrow-ios-forward-fill" />}
            loading={isSubmitting || isCreatingClaim}
            sx={{
              ml: { md: 'auto' },
              // maxWidth: { md: 760 },
              py: 1.5,
              borderRadius: 2,
              ...(uploadedCount !== totalDocs && {
                bgcolor: alpha(theme.palette.grey[500], 0.24),
                color: 'text.disabled',
                '&.Mui-disabled': {
                  bgcolor: alpha(theme.palette.grey[500], 0.24),
                  color: 'text.disabled',
                },
              }),
            }}
            onClick={async () => {
              const patientId = sessionStorage.getItem('patientToken');
              if (!patientId) {
                enqueueSnackbar('No patient selected. Please register a patient first.', {
                  variant: 'error',
                });
                return;
              }

              try {
                setIsSubmitting(true);

                const payloadDocuments = [];

                for (const doc of docConfigs) {
                  const state = docs[doc.key];
                  const files = state?.files || [];
                  if (!files.length) {
                    throw new Error(`Missing ${doc.title}`);
                  }

                  await uploadPatientDocuments({
                    patientId,
                    docKey: doc.key,
                    files,
                    claimId,
                  });

                  for (const file of files) {
                    const base64 = await getBase64(file);
                    payloadDocuments.push({
                      document_type: mapDocType(doc.key),
                      file_name: file.name,
                      file_type: file.type,
                      file_base64: base64,
                    });
                  }
                }

                const claimDetailsPayload = {
                  claim_details: {
                    claim_id: claimId,
                    patient_name: patientData?.fullName || '',
                    policy_number: patientData?.policyNumber || '',
                  },
                  documents: payloadDocuments,
                };

                const uploadUrl = `${CLAIMS_UPLOAD_BASE.replace(
                  /\/$/,
                  ''
                )}/api/claims/upload-documents`;
                await axios.post(uploadUrl, claimDetailsPayload);
                enqueueSnackbar('All documents uploaded successfully', { variant: 'success' });
                const refreshed = await mutatePatient?.();
                const refreshedPatient = refreshed?.patient || fetchedPatient;
                const hasUploadedDocuments =
                  Array.isArray(refreshedPatient?.documents) && refreshedPatient.documents.length > 0;

                if (!hasUploadedDocuments) {
                  enqueueSnackbar('Documents are still syncing. Please try again in a moment.', {
                    variant: 'warning',
                  });
                  return;
                }

                navigate(paths.dashboard.claim.aiProcessing);
              } catch (error) {
                console.error(error);
                const message =
                  typeof error === 'string'
                    ? error
                    : error?.error?.message || error?.message || 'Failed to upload documents';
                enqueueSnackbar(message, { variant: 'error' });
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            Proceed to AI Processing
          </LoadingButton>
        </Stack>

        {/* Requirements */}
        <Card
          sx={{
            p: 3,
            borderRadius: 2,
            border: `2px solid ${theme.palette.primary.main}`,
            bgcolor: alpha(theme.palette.primary.main, 0.06),
          }}
        >
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Document Requirements
          </Typography>

          <Stack spacing={1.25}>
            {[
              'All documents must be clear and legible',
              'Accepted formats: PDF, JPG, PNG',
              'Maximum file size: 10MB per document',
              'Bank details must match policy holder name',
            ].map((text) => (
              <Stack key={text} direction="row" spacing={1.5} alignItems="center">
                <Iconify
                  icon="eva:checkmark-circle-2-fill"
                  width={20}
                  sx={{ color: 'success.main' }}
                />
                <Typography variant="body2">{text}</Typography>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </Container>
  );
}
