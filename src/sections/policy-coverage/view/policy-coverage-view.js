import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import {
  Container,
  Typography,
  Stack,
  Box,
  Alert,
  CircularProgress,
  Card,
  Grid,
} from '@mui/material';
import { useSettingsContext } from 'src/components/settings';
import { paths } from 'src/routes/paths';
import { PolicyCoverageTable } from 'src/sections/ai-processing/view/components/policy-coverage-table';
import { ActionButtons } from 'src/sections/ai-processing/view/components/action-buttons';
import { useGetPatient, savePolicyCoverageLines } from 'src/api/patients';
import { useGetAIProcessingResults } from 'src/api/ai-processing';

// ----------------------------------------------------------------------

function firstNonEmpty(...values) {
  for (const v of values) {
    if (v !== null && v !== undefined && String(v).trim() !== '') {
      return String(v).trim();
    }
  }
  return '';
}

export default function PolicyCoverageView() {
  const settings = useSettingsContext();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const coverageTableRef = useRef(null);
  const [proceedSaving, setProceedSaving] = useState(false);

  const patientId = sessionStorage.getItem('patientToken');
  const { patient, mutatePatient } = useGetPatient(patientId);
  const claimId = patient?.claimId;
  const policyNumber = patient?.policyNumber || '';

  const { results, resultsLoading } = useGetAIProcessingResults(claimId);

  const overallStatus = results?.overall_status || 'PENDING';
  const isAiRunning =
    overallStatus === 'QUEUED' || overallStatus === 'PENDING' || overallStatus === 'PROCESSING';
  const resultsAreTerminal = overallStatus === 'COMPLETED' || overallStatus === 'FAILED';

  const documents = results?.documents || [];
  const medicalInvoice = documents.find((d) => d.document_type === 'medical_invoice');
  const medicalReport = documents.find(
    (d) =>
      d.document_type === 'medical_report' ||
      String(d.document_type || '')
        .toLowerCase()
        .includes('medical_report')
  );
  const dischargeSummary = documents.find(
    (d) =>
      d.document_type === 'discharge_summary' ||
      d.document_type === 'DischargeSummary' ||
      String(d.document_type || '')
        .toLowerCase()
        .includes('discharge')
  );
  const invoiceExtracted = medicalInvoice?.extracted_fields || null;
  const medicalReportExtracted = medicalReport?.extracted_fields || null;
  const dischargeExtracted = dischargeSummary?.extracted_fields || null;

  const bankDetailsDocument = documents.find((d) =>
    String(d?.document_type || '')
      .toLowerCase()
      .includes('bank')
  );
  const bankExtracted = bankDetailsDocument?.extracted_fields || {};
  const bankExtractedNested =
    bankExtracted?.bank_details ||
    bankExtracted?.account_details ||
    bankExtracted?.claim_form ||
    {};
  const normalizedBankDetails = {
    bankName: firstNonEmpty(
      bankExtracted.bank_name,
      bankExtracted.bankName,
      bankExtractedNested.bank_name,
      bankExtractedNested.bankName
    ),
    accountName: firstNonEmpty(
      bankExtracted.account_name,
      bankExtracted.accountName,
      bankExtractedNested.account_name,
      bankExtractedNested.accountName
    ),
    accountNumber: firstNonEmpty(
      bankExtracted.account_number,
      bankExtracted.accountNumber,
      bankExtractedNested.account_number,
      bankExtractedNested.accountNumber
    ),
    paymentCurrency: firstNonEmpty(
      bankExtracted.payment_currency,
      bankExtracted.paymentCurrency,
      bankExtracted.currency,
      bankExtractedNested.payment_currency,
      bankExtractedNested.paymentCurrency,
      bankExtractedNested.currency
    ),
  };

  const handleProceedToVerification = useCallback(async () => {
    if (coverageTableRef.current?.getLinesForSave) {
      try {
        setProceedSaving(true);
        const lines = coverageTableRef.current.getLinesForSave();
        const formValues = coverageTableRef.current?.getFormValues?.() || {};
        await savePolicyCoverageLines(patientId, {
          lines,
          hospitalName: formValues.hospitalName || '',
          nights: formValues.nights,
          extractedNights: formValues.extractedNights,
          bankDetails: normalizedBankDetails,
        });
        await mutatePatient?.();
        enqueueSnackbar('Policy coverage saved', { variant: 'success' });
      } catch (e) {
        const message = e?.error?.message || e?.message || 'Failed to save policy coverage';
        enqueueSnackbar(message, { variant: 'error' });
        return;
      } finally {
        setProceedSaving(false);
      }
    }
    navigate(paths.dashboard.claim.aiVerification);
  }, [patientId, enqueueSnackbar, navigate, normalizedBankDetails, mutatePatient]);

  const handleProcessDocument = () => {
    navigate(paths.dashboard.claim.aiProcessing);
  };

  const showLoading = resultsLoading && !results;

  const claimInfo = [
    { label: 'Claim ID', value: claimId || 'N/A' },
    { label: 'Patient Name', value: patient?.fullName || 'N/A' },
    { label: 'Policy Number', value: patient?.policyNumber || 'N/A' },
    { label: 'Claim Type', value: patient?.insuranceType || 'N/A' },
  ];

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Card sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="subtitle1" sx={{ mb: 2 }}>
            Claim Information
          </Typography>
          <Grid container spacing={2}>
            {claimInfo.map((item) => (
              <Grid key={item.label} item xs={12} sm={6} md={3}>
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
                  }}
                >
                  {item.value}
                </Typography>
              </Grid>
            ))}
          </Grid>
        </Card>

        {showLoading && (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        )}

        {!showLoading && !claimId && (
          <Alert severity="warning">
            No claim is linked to this patient yet. Complete AI processing first.
          </Alert>
        )}

        {!showLoading && claimId && !resultsAreTerminal && (
          <Alert severity="info">
            {isAiRunning
              ? 'AI processing is still running. This page will unlock when extraction finishes.'
              : 'Complete AI document processing before editing policy coverage.'}
          </Alert>
        )}

        {!showLoading && claimId && resultsAreTerminal && (
          <PolicyCoverageTable
            ref={coverageTableRef}
            policyId={policyNumber}
            extractedFields={invoiceExtracted}
            medicalReportFields={medicalReportExtracted}
            dischargeFields={dischargeExtracted}
          />
        )}

        <ActionButtons
          isProcessing={isAiRunning}
          onProcessDocument={handleProcessDocument}
          isProcessingComplete={Boolean(claimId && resultsAreTerminal && !isAiRunning)}
          onProceedToVerification={handleProceedToVerification}
          proceedSaving={proceedSaving}
          backPath={paths.dashboard.claim.aiProcessing}
          backLabel="Back to AI Processing"
          primaryProceedLabel="Proceed to AI Verification"
        />
      </Stack>
    </Container>
  );
}
