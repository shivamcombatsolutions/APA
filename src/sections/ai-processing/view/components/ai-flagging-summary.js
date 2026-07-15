import { Card, CardContent, Typography, Box, Stack } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

function calculateFlags(apiData, selectedTab) {
  let warnings = [];
  let errors = [];
  let infos = [];

  if (apiData && apiData.documents) {
    const document = apiData.documents[selectedTab];
    if (document && document.extracted_fields) {
      if (
        document.extracted_fields.document_warnings &&
        (Array.isArray(document.extracted_fields.document_warnings)
          ? document.extracted_fields.document_warnings.length > 0
          : true)
      ) {
        warnings.push(document.extracted_fields.document_warnings);
      }
      if (
        document.extracted_fields.document_errors &&
        (Array.isArray(document.extracted_fields.document_errors)
          ? document.extracted_fields.document_errors.length > 0
          : true)
      ) {
        errors.push(document.extracted_fields.document_errors);
      }
      if (
        document.extracted_fields.document_suggestions &&
        (Array.isArray(document.extracted_fields.document_suggestions)
          ? document.extracted_fields.document_suggestions.length > 0
          : true)
      ) {
        infos.push(document.extracted_fields.document_suggestions);
      }
    }
  }

  return {
    warnings: warnings.length,
    errors: errors.length,
    infos: infos.length,
    warningMessages: warnings,
    errorMessages: errors,
    infoMessages: infos,
  };
}

// ----------------------------------------------------------------------

export function AIFlaggingSummary({ selectedTab = 0, apiData }) {
  const theme = useTheme();
  const flags = calculateFlags(apiData, selectedTab);

  const getWarningMessage = () => {
    if (flags.warnings === 0) return 'No warnings detected';
    if (flags.warningMessages.length > 0) return flags.warningMessages[0];
    return 'Verification needed';
  };

  const getErrorMessage = () => {
    if (flags.errors === 0) return 'No critical issues found';
    if (flags.errorMessages.length > 0) return flags.errorMessages[0];
    return 'Critical issues detected';
  };

  const getInfoMessage = () => {
    if (flags.infos === 0) return 'No suggestions';
    if (flags.infoMessages.length > 0) return flags.infoMessages[0];
    return 'Review recommended';
  };

  return (
    <Card
      sx={{
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.1)}, ${alpha(
          theme.palette.success.light,
          0.1
        )})`,
        border: `2px solid ${theme.palette.primary.main}`,
      }}
    >
      <CardContent>
        <Typography variant="h6" sx={{ mb: 3 }}>
          AI Flagging Summary
        </Typography>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                bgcolor: alpha(theme.palette.warning.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Iconify icon="eva:alert-triangle-outline" color="warning.main" />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">
                {flags.warnings} {flags.warnings === 1 ? 'Warning' : 'Warnings'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {getWarningMessage()}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                bgcolor: alpha(theme.palette.error.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Iconify icon="eva:alert-circle-outline" color="error.main" />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">
                {flags.errors} {flags.errors === 1 ? 'Error' : 'Errors'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {getErrorMessage()}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                bgcolor: alpha(theme.palette.info.main, 0.1),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Iconify icon="eva:info-outline" color="info.main" />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2">
                {flags.infos} {flags.infos === 1 ? 'Suggestion' : 'Suggestions'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {getInfoMessage()}
              </Typography>
            </Box>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
