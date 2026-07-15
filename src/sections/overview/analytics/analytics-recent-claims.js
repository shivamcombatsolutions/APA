import PropTypes from 'prop-types';
// @mui
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
// components
import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import { fNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'claimId', label: 'Claim ID', align: 'left' },
  { id: 'patientName', label: 'Patient Name' },
  { id: 'type', label: 'Type' },
  { id: 'amount', label: 'Amount (LAK)', align: 'left' },
  { id: 'status', label: 'Status' },
  { id: 'currentStage', label: 'Current Stage' },
  { id: 'action', label: 'Action' },
];

// ----------------------------------------------------------------------

function formatLAK(amount) {
  return fNumber(amount);
}

function getStatusColor(status) {
  const statusColors = {
    'In Review': 'warning',
    Approved: 'success',
    Escalated: 'error',
    Pending: 'default',
    Rejected: 'error',
  };
  return statusColors[status] || 'default';
}

function getTypeColor(type) {
  const key = String(type || '')
    .split(',')[0]
    .trim();
  if (key === 'OPD') return 'info';
  if (key === 'PA') return 'warning';
  if (key === 'IPD') return 'primary';
  return 'default';
}

// ----------------------------------------------------------------------

export default function AnalyticsRecentClaims({
  title,
  subheader,
  tableData,
  onViewAll,
  onViewClaims,
  onViewClaimDetails,
  ...other
}) {
  return (
    <Card {...other}>
      <Box
        sx={{ p: 3, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Box>
          <Typography variant="h6">{title}</Typography>
          {subheader && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {subheader}
            </Typography>
          )}
        </Box>
        <Link
          component="button"
          variant="body2"
          sx={{ cursor: 'pointer' }}
          onClick={() => {
            onViewAll?.();
          }}
        >
          View All
        </Link>
      </Box>

      <TableContainer sx={{ overflow: 'unset' }}>
        <Scrollbar>
          <Table sx={{ minWidth: 800 }}>
            <TableHead>
              <TableRow>
                {TABLE_HEAD.map((headCell) => (
                  <TableCell key={headCell.id} align={headCell.align || 'left'}>
                    {headCell.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {tableData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={TABLE_HEAD.length}>
                    <Typography
                      variant="body2"
                      sx={{ py: 3, color: 'text.secondary' }}
                      align="left"
                    >
                      No claims in the database yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {tableData.map((row, index) => (
                <TableRow key={row._id || row.claimId || `row-${index}`} hover>
                  <TableCell align="left" sx={{ textAlign: 'left' }}>
                    <Typography variant="subtitle2">{row.claimId}</Typography>
                  </TableCell>

                  <TableCell>
                    <Link
                      component="button"
                      variant="body2"
                      onClick={() => {
                        onViewClaims?.(row.patientId);
                      }}
                      sx={{
                        cursor: 'pointer',
                        color: 'primary.main',
                        textAlign: 'left',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      {row.patientName}
                    </Link>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={row.type}
                      size="small"
                      color={getTypeColor(row.type)}
                      sx={{ minWidth: 60 }}
                    />
                  </TableCell>

                  <TableCell align="left">{formatLAK(row.amount)}</TableCell>

                  <TableCell>
                    <Chip
                      label={row.status}
                      size="small"
                      color={getStatusColor(row.status)}
                      sx={{ minWidth: 100 }}
                    />
                  </TableCell>

                  <TableCell>{row.currentStage}</TableCell>

                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => {
                        onViewClaimDetails?.(row);
                      }}
                      sx={{ color: 'primary.main' }}
                    >
                      <Iconify icon="eva:eye-fill" width={20} height={20} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Scrollbar>
      </TableContainer>
    </Card>
  );
}

AnalyticsRecentClaims.propTypes = {
  subheader: PropTypes.string,
  tableData: PropTypes.array,
  title: PropTypes.string,
  onViewAll: PropTypes.func,
  onViewClaims: PropTypes.func,
  onViewClaimDetails: PropTypes.func,
};
