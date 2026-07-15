import { useMemo } from 'react';
import { Box, Card, CardContent, Typography, Tabs, Tab, Stack, Alert } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Iconify from 'src/components/iconify';
import { a11yProps } from './tab-panel';
import { getExtractionDisplayState } from '../utils/extraction-display';

// ----------------------------------------------------------------------

function formatPreviewValue(value) {
  if (Array.isArray(value)) {
    return value
      .map((item, index) => {
        if (item && typeof item === 'object') {
          const details = Object.entries(item)
            .filter(([, nestedValue]) => nestedValue !== null && nestedValue !== undefined)
            .map(
              ([nestedKey, nestedValue]) =>
                `${nestedKey.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}: ${nestedValue}`
            )
            .join(', ');

          return `${index + 1}. ${details}`;
        }

        return `${index + 1}. ${item}`;
      })
      .join('\n');
  }

  if (value && typeof value === 'object') {
    return Object.entries(value)
      .filter(([, nestedValue]) => nestedValue !== null && nestedValue !== undefined)
      .map(
        ([nestedKey, nestedValue]) =>
          `${nestedKey.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}: ${nestedValue}`
      )
      .join('\n');
  }

  return String(value);
}

export function DocumentPreview({
  selectedTab,
  onTabChange,
  highlightedField,
  onFieldHighlight,
  activeStep,
  apiData,
  isProcessing,
}) {
  const theme = useTheme();

  const previewExtraction = useMemo(() => {
    const doc = apiData?.documents?.[selectedTab];
    if (!doc) {
      return null;
    }
    const { showNoExtractionMessage, entries } = getExtractionDisplayState(
      doc,
      apiData?.overall_status
    );
    return { doc, showNoExtractionMessage, entries };
  }, [selectedTab, apiData?.documents, apiData?.overall_status]);

  const documents =
    apiData?.documents?.map((doc, index) => ({
      id: index,
      name: doc.document_type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      status:
        apiData.overall_status === 'COMPLETED'
          ? 'completed'
          : 'PROCESSING'
          ? 'processing'
          : 'FAILED',
    })) || [];

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6">Document Preview</Typography>
          {/* <Button size="small" startIcon={<Iconify icon="eva:eye-outline" />} variant="outlined">
            Full View
          </Button> */}
        </Box>

        {/* Document Tabs */}
        <Tabs
          value={selectedTab}
          onChange={onTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ mb: 3 }}
        >
          {documents.map((doc) => (
            <Tab
              key={doc.id}
              label={doc.name}
              // icon={
              //   <Chip
              //     size="small"
              //     label={doc.status}
              //     color={getStatusColor(doc.status)}
              //     variant="outlined"
              //   />
              // }
              iconPosition="end"
              {...a11yProps(doc.id)}
            />
          ))}
        </Tabs>

        {/* Document Display */}
        <Box
          sx={{
            position: 'relative',
            aspectRatio: '3/4',
            background: `linear-gradient(135deg, ${alpha(theme.palette.grey[100], 0.5)}, ${alpha(
              theme.palette.grey[200],
              0.5
            )})`,
            borderRadius: 2,
            border: `2px solid ${theme.palette.divider}`,
            overflow: 'hidden',
          }}
        >
          {/* Scanning Animation - Only during OCR step */}
          {activeStep === 0 && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(theme.palette.background.paper, 0.95),
                backdropFilter: 'blur(4px)',
                zIndex: 10,
              }}
            >
              <Stack alignItems="center" spacing={2}>
                <Iconify icon="eva:scan-outline" width={48} sx={{ color: 'primary.main' }} />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Scanning document...
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  OCR processing in progress
                </Typography>
              </Stack>
            </Box>
          )}

          {/* Loading Overlay - When processing */}
          {isProcessing && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(theme.palette.background.paper, 0.95),
                backdropFilter: 'blur(4px)',
                zIndex: 10,
              }}
            >
              <Stack alignItems="center" spacing={2}>
                <Iconify
                  icon="eva:loader-outline"
                  width={48}
                  sx={{ color: 'primary.main', animation: 'spin 1s linear infinite' }}
                />
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  Processing documents...
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  AI analysis in progress
                </Typography>
              </Stack>
            </Box>
          )}

          {/* Extraction Processing Overlay - During extraction step */}
          {activeStep === 1 && apiData?.overall_status === 'PROCESSING' && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                p: 2,
                bgcolor: alpha(theme.palette.warning.main, 0.1),
                borderBottom: `2px solid ${theme.palette.warning.main}`,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Iconify icon="eva:brain-outline" width={20} sx={{ color: 'warning.main' }} />
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'warning.main' }}>
                Extracting data fields...
              </Typography>
            </Box>
          )}

          {/* Simulated Document Content - Only show after OCR completes */}
          {activeStep >= 1 && previewExtraction && (
            <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
              <Box>
                <Box sx={{ mb: 3, pb: 2, borderBottom: `2px solid ${theme.palette.divider}` }}>
                  <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 600 }}>
                    {previewExtraction.doc.document_type.replace(/_/g, ' ').toUpperCase()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    File: {previewExtraction.doc.file_name}
                  </Typography>
                  {previewExtraction.doc.processing_completed_at && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Processing completed at: {previewExtraction.doc.processing_completed_at}
                    </Typography>
                  )}
                </Box>

                {previewExtraction.showNoExtractionMessage ? (
                  <Alert severity="info" sx={{ alignItems: 'center' }}>
                    Nothing got extracted from this file.
                  </Alert>
                ) : (
                  <Box sx={{ mb: 3 }}>
                    {previewExtraction.entries.map(([key, value]) => {
                      const label = key
                        .replace(/_/g, ' ')
                        .replace(/\b\w/g, (l) => l.toUpperCase());
                      const formattedValue = formatPreviewValue(value);

                      return (
                        <Box
                          key={key}
                          sx={{
                            p: 2,
                            bgcolor:
                              highlightedField === label
                                ? alpha(theme.palette.primary.main, 0.1)
                                : 'grey.100',
                            borderRadius: 1,
                            border:
                              highlightedField === label
                                ? `2px solid ${theme.palette.primary.main}`
                                : 'none',
                            mb: 1,
                            cursor: 'pointer',
                          }}
                          onMouseEnter={() => onFieldHighlight(label)}
                          onMouseLeave={() => onFieldHighlight(null)}
                        >
                          <Typography
                            variant="body2"
                            sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}
                          >
                            <strong>{label}:</strong> {formattedValue}
                          </Typography>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            </Box>
          )}

          {/* Scanning Line Effect */}
          {activeStep === 0 && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 2,
                  bgcolor: 'primary.main',
                  boxShadow: theme.shadows[4],
                  animation: 'scanning 2s linear infinite',
                },
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
