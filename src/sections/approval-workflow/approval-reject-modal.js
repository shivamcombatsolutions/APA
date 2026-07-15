import PropTypes from 'prop-types';
import { useState } from 'react';
// @mui
import {
  Box,
  Button,
  Card,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
// components
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

ApprovalRejectModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
};

export default function ApprovalRejectModal({ open, onClose, onConfirm }) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectionNotes, setRejectionNotes] = useState('');
  const hasValidReason = Boolean(rejectionReason.trim());
  const hasValidNotes = Boolean(rejectionNotes.trim());

  const handleConfirm = () => {
    if (!hasValidReason || !hasValidNotes) return;
    onConfirm({ reason: rejectionReason, notes: rejectionNotes });
    setRejectionReason('');
    setRejectionNotes('');
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2 }}>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 1.5,
            bgcolor: 'error.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Iconify icon="eva:close-circle-fill" width={24} sx={{ color: 'error.main' }} />
        </Box>
        <Box>
          <Typography variant="h6">Reject & Return for Correction</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 'normal' }}>
            Provide details for rejection
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Stack spacing={3} sx={{ mt: 1 }}>
          <TextField
            select
            fullWidth
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            SelectProps={{ native: true }}
          >
            <option value="" disabled>
              
            </option>
            <option value="Incomplete documentation">Incomplete documentation</option>
            <option value="Information mismatch">Information mismatch</option>
            <option value="Policy coverage issue">Policy coverage issue</option>
            <option value="Amount verification needed">Amount verification needed</option>
            <option value="Other">Other</option>
          </TextField>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Additional Notes"
            placeholder="Provide detailed feedback for correction..."
            value={rejectionNotes}
            onChange={(e) => setRejectionNotes(e.target.value)}
            required
          />

          {/* <Card
            sx={{
              p: 2,
              bgcolor: 'info.lighter',
              border: '1px solid',
              borderColor: 'info.main',
            }}
          >
            <FormControlLabel
              control={<Checkbox sx={{ color: 'info.main' }} />}
              label="Attach reference document"
              sx={{ color: 'text.primary' }}
            />
          </Card> */}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          size="large"
          onClick={onClose}
          color="inherit"
          variant="outlined"
          fullWidth
          sx={{ mr: 1 }}
        >
          Cancel
        </Button>
        <Button
          size="large"
          variant="contained"
          color="error"
          fullWidth
          onClick={handleConfirm}
          disabled={!hasValidReason || !hasValidNotes}
        >
          Reject Claim
        </Button>
      </DialogActions>
    </Dialog>
  );
}
