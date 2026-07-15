import PropTypes from 'prop-types';
import { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Collapse,
  Divider,
} from '@mui/material';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

VerificationChecks.propTypes = {
  verificationChecks: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      question: PropTypes.string.isRequired,
      status: PropTypes.oneOf(['pass', 'warning', 'fail']).isRequired,
      detail: PropTypes.string.isRequired,
      icon: PropTypes.string.isRequired,
    })
  ).isRequired,
  getStatusConfig: PropTypes.func.isRequired,
};

export function VerificationChecks({ verificationChecks, getStatusConfig }) {
  const [expandedCard, setExpandedCard] = useState(null);

  const handleExpandClick = (checkId) => {
    setExpandedCard(expandedCard === checkId ? null : checkId);
  };

  return (
    <Card sx={{ mb: 4, borderRadius: 3 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Verification Questions
        </Typography>
        {verificationChecks.map((check) => {
          const config = getStatusConfig(check.status);
          const isExpanded = expandedCard === check.id;

          return (
            <Card
              key={check.id}
              sx={{
                mb: 2,
                border: 2,
                borderColor: config.borderColor,
                borderRadius: 2,
                '&:hover': {
                  boxShadow: 2,
                },
              }}
            >
              <Box
                sx={{
                  bgcolor: config.bgColor,
                  p: 2,
                  cursor: 'pointer',
                }}
                onClick={() => handleExpandClick(check.id)}
              >
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={2} flex={1}>
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        bgcolor: config.bgColor,
                        border: 2,
                        borderColor: config.borderColor,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Iconify icon={check.icon} sx={{ color: config.color, fontSize: 32 }} />
                    </Box>
                    <Box flex={1}>
                      <Typography variant="h6" sx={{ mb: 0.5 }}>
                        {check.question}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Click to view details
                      </Typography>
                    </Box>
                  </Box>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Chip
                      icon={<Iconify icon={config.icon} />}
                      label={config.label}
                      sx={{
                        bgcolor: config.color,
                        color: 'white',
                        borderColor: config.borderColor,
                        border: 1,
                        fontWeight: 'bold',
                      }}
                    />
                    <IconButton
                      sx={{
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                        color: 'text.secondary',
                      }}
                    >
                      <Iconify icon="solar:alt-arrow-down-bold" />
                    </IconButton>
                  </Box>
                </Box>
              </Box>

              {/* Expanded Details */}
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Divider />
                <Box sx={{ p: 3, bgcolor: 'background.paper' }}>
                  <Typography variant="body2" sx={{ lineHeight: 1.8, mb: 2 }}>
                    {check.detail}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 3,
                      pt: 2,
                      borderTop: 1,
                      borderColor: 'divider',
                      flexWrap: 'wrap',
                    }}
                  >
                    {check.timestamp && (
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          Verified At
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {check.timestamp}
                        </Typography>
                      </Box>
                    )}
                    {check.confidence !== undefined && (
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          Confidence Score
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: '#246BFD' }}>
                          {check.confidence}%
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Collapse>
            </Card>
          );
        })}
      </CardContent>
    </Card>
  );
}
