import { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  LinearProgress,
  Tooltip,
  Alert,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Iconify from 'src/components/iconify';
import { getExtractionDisplayState } from '../utils/extraction-display';

// ----------------------------------------------------------------------

function getConfidenceColor(confidence) {
  if (confidence >= 95) return 'success';
  if (confidence >= 85) return 'warning';
  return 'error';
}

function getFlagIcon(type) {
  switch (type) {
    case 'warning':
      return <Iconify icon="eva:alert-triangle-outline" color="warning.main" />;
    case 'error':
      return <Iconify icon="eva:alert-circle-outline" color="error.main" />;
    case 'info':
      return <Iconify icon="eva:info-outline" color="info.main" />;
    default:
      return null;
  }
}

function formatExtractionValue(value) {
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

// ----------------------------------------------------------------------

export function ExtractedData({
  selectedTab,
  editMode,
  highlightedField,
  onFieldHighlight,
  onEditModeToggle,
  activeStep,
  apiData,
}) {
  const theme = useTheme();

  // Show data only after extraction step (step 1) is completed
  const shouldShowData = activeStep >= 1;

  const { dataToShow, showNoExtractionMessage } = useMemo(() => {
    const empty = { dataToShow: [], showNoExtractionMessage: false };
    if (!shouldShowData || !apiData?.documents) {
      return empty;
    }

    const document = apiData.documents[selectedTab];
    if (!document) {
      return empty;
    }

    const { showNoExtractionMessage: noMsg, entries } = getExtractionDisplayState(
      document,
      apiData.overall_status
    );

    if (noMsg) {
      return { dataToShow: [], showNoExtractionMessage: true };
    }

    const rows = entries.map(([key, value]) => {
      let flagType = null;
      let flagMessage = null;

      const mockConfidence = value
        ? Math.min(100, Math.max(75, 100 - (String(value).length % 20)))
        : 80;

      return {
        fieldKey: key,
        label: key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
        value: formatExtractionValue(value),
        confidence: mockConfidence,
        editable: true,
        flagType,
        flagMessage,
      };
    });

    return { dataToShow: rows, showNoExtractionMessage: false };
  }, [shouldShowData, selectedTab, apiData?.documents, apiData?.overall_status]);

  // State to manage field values for editing
  const [fieldValues, setFieldValues] = useState({});

  // Initialize field values when tab changes or data is available
  useEffect(() => {
    if (dataToShow.length > 0) {
      const initialValues = {};
      dataToShow.forEach((field) => {
        initialValues[field.fieldKey] = field.value;
      });
      setFieldValues(initialValues);
    } else {
      setFieldValues({});
    }
  }, [selectedTab, dataToShow]);

  // Handle field value change
  const handleFieldChange = (fieldKey, newValue) => {
    setFieldValues((prev) => ({
      ...prev,
      [fieldKey]: newValue,
    }));
  };

  return (
    <Card>
      <CardContent>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}
        >
          <Box>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Extracted Data
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {activeStep < 1
                ? 'Waiting for data extraction...'
                : activeStep === 1
                ? 'Extracting data...'
                : 'AI-powered field extraction'}
            </Typography>
          </Box>
          {/* {shouldShowData && (
            <Button
              size="small"
              startIcon={
                editMode ? <Iconify icon="eva:save-outline" /> : <Iconify icon="eva:edit-2-outline" />
              }
              onClick={onEditModeToggle}
              variant={editMode ? 'contained' : 'outlined'}
              color={editMode ? 'success' : 'inherit'}
            >
              {editMode ? 'Save' : 'Edit'}
            </Button>
          )} */}
        </Box>

        {!shouldShowData ? (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 300,
              gap: 2,
            }}
          >
            <Iconify icon="eva:clock-outline" width={48} sx={{ color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary">
              Data extraction will begin after OCR scanning completes
            </Typography>
          </Box>
        ) : showNoExtractionMessage ? (
          <Alert severity="info" sx={{ alignItems: 'center' }}>
            Nothing got extracted from this file.
          </Alert>
        ) : (
          <Box sx={{ maxHeight: 600, overflowY: 'auto', pr: 1 }}>
            {dataToShow.map((field) => (
              <Box
                key={field.fieldKey}
                sx={{
                  p: 3,
                  borderRadius: 2,
                  border: `2px solid ${
                    highlightedField === field.label
                      ? theme.palette.primary.main
                      : theme.palette.divider
                  }`,
                  mb: 2,
                  transition: 'all 0.2s',
                  bgcolor:
                    highlightedField === field.label
                      ? alpha(theme.palette.primary.main, 0.05)
                      : 'background.paper',
                  // transform: highlightedField === field.label ? 'scale(1.02)' : 'scale(1)',
                  boxShadow: highlightedField === field.label ? theme.shadows[4] : 'none',
                }}
                onMouseEnter={() => onFieldHighlight(field.label)}
                onMouseLeave={() => onFieldHighlight(null)}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    mb: 2,
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ mb: 1, display: 'block' }}
                    >
                      {field.label}
                    </Typography>
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      value={
                        fieldValues[field.fieldKey] !== undefined
                          ? fieldValues[field.fieldKey]
                          : field.value
                      }
                      onChange={(e) => handleFieldChange(field.fieldKey, e.target.value)}
                      minRows={field.value.includes('\n') ? 3 : 1}
                      InputProps={{
                        readOnly: !(editMode && field.editable),
                      }}
                      variant={editMode && field.editable ? 'outlined' : 'standard'}
                      sx={{
                        '& .MuiInputBase-input.MuiInputBase-input-readOnly': {
                          cursor: 'default',
                          WebkitTextFillColor: theme.palette.text.primary,
                        },
                      }}
                    />
                  </Box>
                  {field.flagType && (
                    <Tooltip
                      title={
                        field.flagMessage ? (
                          <Typography variant="caption">{field.flagMessage}</Typography>
                        ) : (
                          ''
                        )
                      }
                      arrow
                    >
                      <Box sx={{ ml: 2 }}>{getFlagIcon(field.flagType)}</Box>
                    </Tooltip>
                  )}
                </Box>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                    <Box sx={{ flex: 1, maxWidth: 100 }}>
                      <LinearProgress
                        variant="determinate"
                        value={field.confidence}
                        color={getConfidenceColor(field.confidence)}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                    </Box>
                    <Typography
                      variant="caption"
                      color={`${getConfidenceColor(field.confidence)}.main`}
                      sx={{ minWidth: 40 }}
                    >
                      {field.confidence}%
                    </Typography>
                  </Box>
                  {!field.editable && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontStyle: 'italic' }}
                    >
                      Auto-verified
                    </Typography>
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
