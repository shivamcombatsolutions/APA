import PropTypes from 'prop-types';
// @mui
import { alpha } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';

import Iconify from 'src/components/iconify';
import { fDateTime } from 'src/utils/format-time';
import { getPatientDocument } from 'src/api/patients';

// ----------------------------------------------------------------------

export default function PatientDetailsDialog({ open, onClose, patient }) {
  if (!patient) return null;

  const getClaimAmount = () => {
    const fromStoredTotal = Number(
      patient.claimAmountTotal ?? patient.approvedAmount ?? patient.finance?.approvedAmount
    );
    if (Number.isFinite(fromStoredTotal) && fromStoredTotal > 0) {
      return `${fromStoredTotal.toLocaleString('en-US', { maximumFractionDigits: 0 })} LAK`;
    }

    const lines = Array.isArray(patient.policyCoverageLines) ? patient.policyCoverageLines : [];
    const sumFromLines = lines.reduce((sum, line) => sum + (Number(line?.invoiceAmount) || 0), 0);
    if (sumFromLines > 0) {
      return `${sumFromLines.toLocaleString('en-US', { maximumFractionDigits: 0 })} LAK`;
    }

    return 'N/A';
  };

  const handleViewDocument = async (doc) => {
    try {
      const response = await getPatientDocument(patient._id, doc._id, {
        responseType: 'blob',
      });
      const file = new Blob([response.data], { type: doc.mimeType || 'application/pdf' });
      const url = window.URL.createObjectURL(file);
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error viewing document:', error);
    }
  };

  const renderLabelValue = (label, value) => (
    <Stack direction="row" sx={{ mb: 1 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', width: 140, flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ flexGrow: 1, fontWeight: 'fontWeightMedium' }}>
        {value || '-'}
      </Typography>
    </Stack>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Patient Details</DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={3}>
          {/* Personal Information */}
          <Grid xs={12} md={6}>
            <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
              Personal Information
            </Typography>
            {renderLabelValue('Full Name', patient.fullName)}
            {renderLabelValue('Date of Birth', patient.dateOfBirth)}
            {renderLabelValue('Contact Number', patient.contactNumber)}
            {/* {renderLabelValue('Email', patient.email)} */}
            {renderLabelValue('Address', patient.address)}
          </Grid>

          {/* Insurance Details */}
          <Grid xs={12} md={6}>
            <Typography variant="h6" sx={{ mb: 2, color: 'primary.main' }}>
              Insurance Coverage
            </Typography>
            {renderLabelValue('Policy Number', patient.policyNumber)}
            {renderLabelValue('Insurance Type', patient.insuranceType)}
            {renderLabelValue('Coverage Limit', patient.coverageLimit)}
            {renderLabelValue('Member Since', patient.memberSince)}
            {renderLabelValue('Valid Until', patient.validUntil)}
          </Grid>

          {/* <Grid xs={12}>
            <Divider sx={{ borderStyle: 'dashed', my: 2 }} />
          </Grid> */}

          {/* Uploaded Documents */}
          <Grid xs={12}>
            <Divider sx={{ borderStyle: 'dashed', my: 2 }} />
            <Typography variant="h6" sx={{ mb: 2, color: 'info.main' }}>
              Uploaded Documents
            </Typography>
            {patient.documents && patient.documents.length > 0 ? (
              <Grid container spacing={2} columns={2}>
                {patient.documents.map((doc, index) => (
                  <Grid key={index} xs={2} sm={2} lg={1} xl={1}>
                    <Box
                      sx={{
                        width: '100%',
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        height: '100%',
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.16),
                          '& .action-buttons': { opacity: 1 },
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 1,
                          bgcolor: 'common.white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'info.main',
                        }}
                      >
                        <Iconify icon="eva:file-text-fill" width={24} />
                      </Box>

                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="subtitle2" noWrap>
                          {doc.originalName}
                        </Typography>
                        <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
                          {doc.docKey}
                        </Typography>
                      </Box>

                      <Stack
                        direction="row"
                        className="action-buttons"
                        sx={{ opacity: 0, transition: 'opacity 0.2s' }}
                      >
                        <IconButton size="small" onClick={() => handleViewDocument(doc)}>
                          <Iconify icon="eva:eye-fill" width={18} />
                        </IconButton>
                      </Stack>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No documents uploaded.
              </Typography>
            )}
          </Grid>

          {/* Workflow Status */}
          <Grid xs={12} md={6}>
            <Typography variant="h6" sx={{ mb: 2, color: 'info.main' }}>
              Workflow Status
            </Typography>
            {renderLabelValue('Current Stage', patient.currentStage)}
            <Stack direction="row" sx={{ mb: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', width: 140 }}>
                Status
              </Typography>
              <Chip
                label={patient.approvalStatus}
                color={
                  patient.approvalStatus === 'approved'
                    ? 'success'
                    : patient.approvalStatus === 'rejected'
                    ? 'error'
                    : 'warning'
                }
                size="small"
              />
            </Stack>

            {/* Approval History */}
            {patient.approvalHistory && patient.approvalHistory.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  History:
                </Typography>
                <Grid container spacing={1.5}>
                  {patient.approvalHistory.map((hist, index) => (
                    <Grid key={index} xs={12} sm={6}>
                      <Card sx={{ p: 1.5, bgcolor: 'background.neutral', height: '100%' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
                            {hist.stage}
                          </Typography>
                          <Chip
                            label={hist.status}
                            size="small"
                            variant="outlined"
                            color={hist.status === 'approved' ? 'success' : 'error'}
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        </Stack>
                        <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                          By: {hist.approvedByName}
                        </Typography>
                        {hist.comments && (
                          <Typography
                            variant="caption"
                            display="block"
                            sx={{ fontStyle: 'italic', color: 'text.secondary' }}
                          >
                            "{hist.comments}"
                          </Typography>
                        )}
                        <Typography
                          variant="caption"
                          display="block"
                          sx={{ mt: 0.5, color: 'text.disabled' }}
                        >
                          {fDateTime(hist.timestamp)}
                        </Typography>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Grid>

          {/* Finance Details */}
          {patient.finance && (
            <Grid xs={12}>
              <Divider sx={{ borderStyle: 'dashed', my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2, color: 'warning.main' }}>
                Finance & Settlement
              </Typography>
              <Grid container spacing={2}>
                <Grid xs={12} md={6}>
                  {renderLabelValue('Payment Method', patient.finance.paymentMethod)}
                  {renderLabelValue(
                    'Account Validated',
                    patient.finance.accountValidated ? 'Yes' : 'No'
                  )}
                  {renderLabelValue('Finance Status', patient.finance.status)}
                </Grid>
                <Grid xs={12} md={6}>
                  {patient.finance.settlement && (
                    <>
                      {renderLabelValue(
                        'Processing Time',
                        patient.finance.settlement.processingTime
                      )}
                      {/* {renderLabelValue('Transaction Fee', patient.finance.settlement.transactionFee)} */}
                      {renderLabelValue('Reference No', patient.finance.settlement.referenceNo)}
                      {renderLabelValue('Approved Amount', getClaimAmount())}
                    </>
                  )}
                </Grid>
              </Grid>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

PatientDetailsDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  patient: PropTypes.object,
};
