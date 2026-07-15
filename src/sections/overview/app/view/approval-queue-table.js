import PropTypes from 'prop-types';
// @mui
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Card from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
// components
import Label from 'src/components/label';
import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import { TableHeadCustom } from 'src/components/table';

// ----------------------------------------------------------------------

export default function ApprovalQueueTable({
  title,
  subheader,
  tableData,
  tableLabels,
  onApprove,
  onReject,
  onView,
  onViewClaims,
  filterName,
  onFilterName,
  ...other
}) {
  return (
    <Card {...other}>
      <CardHeader title={title} subheader={subheader} sx={{ mb: 3 }} />

      <Box sx={{ px: 3, pb: 2 }}>
        <TextField
          fullWidth
          value={filterName}
          onChange={onFilterName}
          placeholder="Search by Claim ID or Patient Name..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <TableContainer sx={{ overflow: 'unset' }}>
        <Scrollbar>
          <Table sx={{ minWidth: 680 }}>
            <TableHeadCustom headLabel={tableLabels} />

            <TableBody>
              {tableData.map((row) => (
                <ApprovalQueueRow 
                  key={row.id} 
                  row={row} 
                  onApprove={() => onApprove && onApprove(row.id)}
                  onReject={() => onReject && onReject(row.id)}
                  onView={() => onView && onView(row.id)}
                  onViewClaims={() => onViewClaims && onViewClaims(row.patientId)}
                />
              ))}
            </TableBody>
          </Table>
        </Scrollbar>
      </TableContainer>

      <Divider sx={{ borderStyle: 'dashed' }} />

      {/* <Box sx={{ p: 2, textAlign: 'right' }}>
        <Button
          size="small"
          color="inherit"
          endIcon={<Iconify icon="eva:arrow-ios-forward-fill" width={18} sx={{ ml: -0.5 }} />}
        >
          View All
        </Button>
      </Box> */}
    </Card>
  );
}

ApprovalQueueTable.propTypes = {
  subheader: PropTypes.string,
  tableData: PropTypes.array,
  tableLabels: PropTypes.array,
  title: PropTypes.string,
  onApprove: PropTypes.func,
  onReject: PropTypes.func,
  onView: PropTypes.func,
  onViewClaims: PropTypes.func,
  filterName: PropTypes.string,
  onFilterName: PropTypes.func,
};

// ----------------------------------------------------------------------

function ApprovalQueueRow({ row, onApprove, onReject, onView, onViewClaims }) {
  return (
    <TableRow>
      <TableCell>
        <Button size="small" variant="text" onClick={onViewClaims}>
          {row.claimId}
        </Button>
      </TableCell>

      <TableCell>
        <Typography variant="subtitle2" noWrap>
          {row.patientName}
        </Typography>
      </TableCell>

      <TableCell>{`${Number(row.amount || 0).toLocaleString()} LAK`}</TableCell>

      <TableCell>
        <Label
          variant="soft"
          color={
            (row.status === 'approved' && 'success') ||
            (row.status === 'pending' && 'warning') ||
            (row.status === 'rejected' && 'error') ||
            'default'
          }
        >
          {row.status}
        </Label>
      </TableCell>

      <TableCell align="right">
         <IconButton onClick={onView} sx={{ mr: 1 }}>
            <Iconify icon="eva:eye-fill" />
         </IconButton>
         <IconButton onClick={onViewClaims} sx={{ mr: 1 }}>
            <Iconify icon="eva:list-fill" />
         </IconButton>

         {(row.status === 'pending' || row.status === 'in-review') && (
           <>
             <Button 
                variant="contained" 
                color="success" 
                size="small" 
                sx={{ mr: 1 }}
                onClick={onApprove}
             >
                Approve
             </Button>
             <Button 
                variant="outlined" 
                color="error" 
                size="small"
                onClick={onReject}
             >
                Deny
             </Button>
           </>
         )}
      </TableCell>
    </TableRow>
  );
}

ApprovalQueueRow.propTypes = {
  row: PropTypes.object,
  onApprove: PropTypes.func,
  onReject: PropTypes.func,
  onView: PropTypes.func,
  onViewClaims: PropTypes.func,
};
