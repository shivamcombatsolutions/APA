import PropTypes from 'prop-types';
import { useState } from 'react';
// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function CommunicationPreview({ channels, templates, summary }) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h6">Message Template Preview</Typography>
        <Button
          size="small"
          color="inherit"
          variant="outlined"
          startIcon={<Iconify icon={showPreview ? 'eva:eye-off-fill' : 'eva:eye-fill'} />}
          onClick={() => setShowPreview(!showPreview)}
        >
          {showPreview ? 'Hide Preview' : 'Show Preview'}
        </Button>
      </Stack>

      {/* Placeholder when hidden */}
      {!showPreview && (
        <Stack
          alignItems="center"
          justifyContent="center"
          sx={{ py: 8, color: 'text.disabled', textAlign: 'center' }}
        >
          <Iconify icon="eva:bell-outline" width={48} sx={{ mb: 2, opacity: 0.5 }} />
          <Typography variant="body2">Click "Show Preview" to view notification templates</Typography>
        </Stack>
      )}

      <Collapse in={showPreview}>
        <Stack spacing={3}>
          {/* SMS Preview */}
          {channels.sms && (
            <PreviewCard
              color="#246BFD"
              icon="eva:smartphone-fill"
              title="SMS Preview"
            >
              <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                {templates.sms}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
                Character count: {templates.sms.length}
              </Typography>
            </PreviewCard>
          )}

          {/* Email Preview */}
          {channels.email && (
            <PreviewCard
              color="#1BC47D"
              icon="eva:email-fill"
              title="Email Preview"
            >
              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Subject:
                </Typography>
                <Typography variant="subtitle2">{templates.email.subject}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                  Body:
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                  {templates.email.body}
                </Typography>
              </Box>
            </PreviewCard>
          )}

          {/* WhatsApp Preview */}
          {channels.whatsapp && (
            <PreviewCard
              color="#25D366"
              icon="eva:message-circle-fill"
              title="WhatsApp Preview"
            >
              <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                {templates.sms}
              </Typography>
            </PreviewCard>
          )}

          {/* Portal Preview */}
          {channels.portal && (
            <PreviewCard
              color="#FF9C27"
              icon="eva:bell-fill"
              title="Portal Notification Preview"
            >
              <Card sx={{ p: 2, boxShadow: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                  Claim Status Update
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                  Your claim {summary.claimId} has been approved and paid.
                </Typography>
                <Button size="small" sx={{ color: '#246BFD', p: 0, minWidth: 'auto' }}>
                  View Details →
                </Button>
              </Card>
            </PreviewCard>
          )}
        </Stack>
      </Collapse>
    </Card>
  );
}

CommunicationPreview.propTypes = {
  channels: PropTypes.object,
  templates: PropTypes.object,
  summary: PropTypes.object,
};

// ----------------------------------------------------------------------

function PreviewCard({ color, icon, title, children }) {
  return (
    <Box
      sx={{
        p: 3,
        borderRadius: 1.5,
        border: `2px solid ${color}`,
        bgcolor: alpha(color, 0.04),
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2, color: color }}>
        <Iconify icon={icon} width={20} />
        <Typography variant="subtitle2">{title}</Typography>
      </Stack>
      {children}
    </Box>
  );
}

PreviewCard.propTypes = {
  color: PropTypes.string,
  icon: PropTypes.string,
  title: PropTypes.string,
  children: PropTypes.node,
};
