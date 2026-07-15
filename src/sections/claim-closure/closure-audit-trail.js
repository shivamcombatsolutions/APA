import PropTypes from 'prop-types';
import { useState } from 'react';
// @mui
import { alpha } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CardHeader from '@mui/material/CardHeader';
import Collapse from '@mui/material/Collapse';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function ClosureAuditTrail({ logs }) {
  const [showDetails, setShowDetails] = useState(true);
  const capitalizeFirstLetter = (value = '') =>
    value ? `${value.charAt(0).toUpperCase()}${value.slice(1)}` : '';

  return (
    <Card>
      <CardHeader
        title="Audit Trail"
        subheader="Complete claim history log"
        avatar={
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) => alpha(theme.palette.info.main, 0.08),
              color: 'info.main',
            }}
          >
            <Iconify icon="eva:file-text-outline" width={24} />
          </Box>
        }
        action={
          <Button
            size="small"
            color="inherit"
            onClick={() => setShowDetails(!showDetails)}
            startIcon={<Iconify icon={showDetails ? 'eva:eye-off-fill' : 'eva:eye-fill'} />}
          >
            {showDetails ? 'Hide' : 'Show'} Details
          </Button>
        }
      />

      <Box sx={{ p: 3 }}>
        <Collapse in={showDetails}>
          <Stack spacing={2} sx={{ maxHeight: 400, overflowY: 'auto', pr: 1 }}>
            {logs.map((log, index) => (
              <Box
                key={index}
                sx={{
                  p: 2,
                  borderRadius: 1.5,
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                  bgcolor: (theme) => alpha(theme.palette.grey[500], 0.04),
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2">{capitalizeFirstLetter(log.action)}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {log.timestamp}
                  </Typography>
                </Stack>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                  {capitalizeFirstLetter(log.details)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'info.main', fontWeight: 'bold' }}>
                  By {capitalizeFirstLetter(log.user)}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Collapse>

        {!showDetails && (
          <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
            <Typography variant="body2">Click "Show Details" to view complete audit trail</Typography>
          </Box>
        )}
      </Box>
    </Card>
  );
}

ClosureAuditTrail.propTypes = {
  logs: PropTypes.array,
};
