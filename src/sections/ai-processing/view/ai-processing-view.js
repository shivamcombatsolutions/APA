import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
// @mui
import { Container, Typography, Grid, Stack, Box } from '@mui/material';
// components
import { useSettingsContext } from 'src/components/settings';
// routes
import { paths } from 'src/routes/paths';
// sections
import { AIProcessingProgressSteps } from './components/progress-steps';
import { DocumentPreview } from './components/document-preview';
import { ExtractedData } from './components/extracted-data';
import { AIFlaggingSummary } from './components/ai-flagging-summary';
import { ActionButtons } from './components/action-buttons';
import { useGetPatient } from 'src/api/patients';
import { useGetAIProcessingResults } from 'src/api/ai-processing';

// ----------------------------------------------------------------------

export default function AIProcessingView() {
  const settings = useSettingsContext();
  const navigate = useNavigate();

  const patientId = sessionStorage.getItem('patientToken');

  const { patient } = useGetPatient(patientId);
  const claimId = patient?.claimId;

  const { results } = useGetAIProcessingResults(claimId);

  const [activeStep, setActiveStep] = useState(1); // 0: OCR, 1: Extraction, 2: Validation
  const [selectedTab, setSelectedTab] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [highlightedField, setHighlightedField] = useState(null);

  const overallStatus = results?.overall_status || 'PENDING';
  const isProcessing =
    overallStatus === 'QUEUED' || overallStatus === 'PENDING' || overallStatus === 'PROCESSING';

  useEffect(() => {
    if (overallStatus === 'COMPLETED' || overallStatus === 'FAILED') {
      setActiveStep(2);
    } else {
      setActiveStep(1);
    }
  }, [overallStatus]);

  const stepStatus = {
    0: 'completed',
    1: overallStatus.toLowerCase(), // 'pending', 'completed', 'failed'
    2: overallStatus === 'COMPLETED' ? 'completed' : 'pending',
  };

  const handleTabChange = (event, newValue) => {
    setSelectedTab(newValue);
  };

  const handleFieldHighlight = (field) => {
    setHighlightedField(field);
  };

  const handleEditModeToggle = () => {
    setEditMode(!editMode);
  };

  const handleProcessDocument = () => {
    navigate(paths.dashboard.claim.policyCoverage);
  };

  const handleProceedToPolicyCoverage = useCallback(async () => {
    navigate(paths.dashboard.claim.policyCoverage);
  }, [navigate]);

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        {/* Header */}
        <Box>
          <Typography variant="h3" sx={{ mb: 1 }}>
            AI Document Processing
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            OCR scanning, data extraction, and auto-validation
          </Typography>
        </Box>

        {/* Progress Steps */}
        <AIProcessingProgressSteps activeStep={activeStep} stepStatus={stepStatus} />

        {/* Main Processing Interface */}
        <Grid container spacing={3}>
          {/* Left: Document Preview */}
          <Grid item xs={12} md={6}>
            <DocumentPreview
              selectedTab={selectedTab}
              onTabChange={handleTabChange}
              highlightedField={highlightedField}
              onFieldHighlight={handleFieldHighlight}
              activeStep={activeStep}
              apiData={results}
              isProcessing={isProcessing}
            />
          </Grid>

          {/* Right: Extracted Data */}
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <ExtractedData
                selectedTab={selectedTab}
                editMode={editMode}
                highlightedField={highlightedField}
                onFieldHighlight={handleFieldHighlight}
                onEditModeToggle={handleEditModeToggle}
                activeStep={activeStep}
                apiData={results}
              />
            </Stack>
          </Grid>
        </Grid>
        <AIFlaggingSummary selectedTab={selectedTab} apiData={results} />

        {/* Action Buttons */}
        <ActionButtons
          isProcessing={isProcessing}
          onProcessDocument={handleProcessDocument}
          isProcessingComplete={!isProcessing}
          onProceedToVerification={handleProceedToPolicyCoverage}
          primaryProceedLabel="Proceed to Policy coverage"
        />
      </Stack>

      <style jsx>{`
        @keyframes scanning {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(100%);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </Container>
  );
}
