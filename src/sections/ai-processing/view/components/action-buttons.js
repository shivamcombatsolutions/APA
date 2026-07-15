import { Box, Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { paths } from 'src/routes/paths';
import LoadingButton from '@mui/lab/LoadingButton';

// ----------------------------------------------------------------------

export function ActionButtons({
  isProcessing,
  onProcessDocument,
  isProcessingComplete,
  onProceedToVerification,
  proceedSaving,
  backPath = paths.dashboard.claim.documentCollection,
  backLabel = 'Back to Documents',
  primaryProceedLabel = 'Proceed to AI Verification',
}) {
  const theme = useTheme();
  const navigate = useNavigate();

  const handleButtonClick = async () => {
    if (isProcessingComplete && !isProcessing) {
      if (onProceedToVerification) {
        await onProceedToVerification();
      } else {
        navigate(paths.dashboard.claim.aiVerification);
      }
    } else {
      onProcessDocument();
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
      <Button
        size="large"
        variant="outlined"
        onClick={() => navigate(backPath)}
        sx={{ px: 4, width: { xs: '100%', sm: 'auto' } }}
      >
        {backLabel}
      </Button>
      <LoadingButton
        size="large"
        variant="contained"
        loading={isProcessing || Boolean(proceedSaving)}
        loadingPosition="start"
        onClick={handleButtonClick}
        sx={{
          flex: 1,
          px: 4,
          width: { xs: '100%', sm: 'auto' },
          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.success.main})`,
          color: 'common.white',
          '&:hover': {
            background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.success.dark})`,
          },
          '& .MuiLoadingButton-loadingIndicator': {
            position: 'relative',
            marginRight: 3,
            color: 'common.white',
          },
          '& .MuiLoadingButton-loadingIndicatorStart': {
            color: 'common.white',
          },
          '& span': {
            color: 'common.white',
          },
        }}
      >
        <span>
          {isProcessing
            ? 'Processing...'
            : proceedSaving
            ? 'Saving coverage...'
            : primaryProceedLabel}
        </span>
      </LoadingButton>
    </Box>
  );
}
