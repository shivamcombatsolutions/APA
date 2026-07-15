import {
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  Box,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

const steps = [
  {
    label: 'OCR Scanning',
    description: 'Document digitization',
    icon: 'eva:scan-outline',
  },
  {
    label: 'Data Extraction',
    description: 'AI field recognition',
    icon: 'eva:brain-outline',
  },
  {
    label: 'Auto-Validation',
    description: 'Integrity check',
    // icon: 'eva:checkmark-circle-2-outline',
  },
];

// ----------------------------------------------------------------------

export function AIProcessingProgressSteps({ activeStep, stepStatus }) {
  const theme = useTheme();

  const getStepIcon = (index) => {
    const hasPreviousFailed = Array.from({ length: index }).some((_, i) => stepStatus[i] === 'failed');
    if (hasPreviousFailed) {
      return steps[index].icon;
    }

    if (stepStatus[index] === 'completed') {
      return 'eva:checkmark-fill';
    }
    if (stepStatus[index] === 'failed') {
      return 'eva:alert-triangle-fill';
    }
    if (stepStatus[index] === 'processing' || stepStatus[index] === 'pending') {
      return 'eva:clock-outline';
    }
    return steps[index].icon;
  };

  return (
    <Card>
      <CardContent sx={{ p: 4 }}>
        <Stepper
          activeStep={activeStep}
          alternativeLabel
          connector={
            <StepConnector
              sx={{
                '& .MuiStepConnector-root': {
                  display: 'none',
                },
                '& .MuiStepConnector-horizontal': {
                  display: 'none',
                },
                '& .MuiStepConnector-line': {
                  display: 'none',
                },
              }}
            />
          }
        >
          {steps.map((step, index) => {
            const hasPreviousFailed = Array.from({ length: index }).some((_, i) => stepStatus[i] === 'failed');
            const isActive = activeStep === index && !hasPreviousFailed;
            const isCompleted = stepStatus[index] === 'completed' && !hasPreviousFailed;
            const isFailed = stepStatus[index] === 'failed' && !hasPreviousFailed;
            const isPending = (stepStatus[index] === 'processing' || stepStatus[index] === 'pending') && !hasPreviousFailed;
            const displayStatus = hasPreviousFailed ? null : stepStatus[index];

            return (
              <Step key={step.label}>
                <StepLabel
                  StepIconComponent={() => (
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor:
                          isCompleted
                            ? 'success.main'
                            : isFailed
                            ? 'warning.main'
                            : isPending
                            ? 'info.main'
                            : activeStep > index
                            ? 'success.main'
                            : 'grey.300',
                        color: isActive || isCompleted || isFailed || isPending || activeStep > index ? 'white' : 'grey.600',
                        boxShadow:
                          isActive || isCompleted || activeStep > index
                            ? theme.shadows[4]
                            : 'none',
                        transition: 'all 0.3s ease',
                        position: 'relative',
                      }}
                    >
                      <Iconify icon={getStepIcon(index)} width={24} />
                      {/* {isProcessing && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: -4,
                            right: -4,
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            bgcolor: 'warning.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            animation: 'pulse 1.5s ease-in-out infinite',
                          }}
                        >
                          <Iconify icon="eva:clock-outline" width={12} sx={{ color: 'white' }} />
                        </Box>
                      )} */}
                    </Box>
                  )}
                >
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                      {step.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                      {step.description}
                    </Typography>
                    {displayStatus && (
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'inline-block',
                          px: 1,
                          py: 0.25,
                          borderRadius: 1,
                          bgcolor: isCompleted ? 'success.lighter' : isFailed ? 'error.lighter' : isPending ? 'info.lighter' : 'warning.lighter',
                          color: isCompleted ? 'success.darker' : isFailed ? 'error.darker' : isPending ? 'info.darker' : 'warning.darker',
                          fontWeight: 'bold',
                          textTransform: 'uppercase',
                          fontSize: '0.65rem',
                          mt: 0.5
                        }}
                      >
                        {displayStatus}
                      </Typography>
                    )}
                  </Box>
                </StepLabel>
              </Step>
            );
          })}
        </Stepper>
      </CardContent>
    </Card>
  );
}
