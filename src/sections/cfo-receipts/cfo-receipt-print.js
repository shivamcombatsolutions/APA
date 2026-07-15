import PropTypes from 'prop-types';
import { useCallback } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

// ----------------------------------------------------------------------

function formatCellNum(v) {
  if (v === null || v === undefined || v === '') return '—';
  const n = Number(String(v).replace(/,/g, ''));
  if (!Number.isFinite(n)) return String(v);
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function escapeHtml(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildReceiptHtml(receipt) {
  const claims = Array.isArray(receipt?.claims) ? receipt.claims : [];
  const rows = claims.length
    ? claims
        .map(
          (row, i) => `
          <tr>
            <td class="t-c">${i + 1}</td>
            <td>${escapeHtml(row.claimId || '-')}</td>
            <td>${escapeHtml(row.patientName || '-')}</td>
            <td>${escapeHtml(row.insuredId || '-')}</td>
            <td class="t-r">${formatCellNum(row.payableAmount || 0)}</td>
          </tr>`
        )
        .join('')
    : `<tr><td colspan="5" class="t-c">No claims found.</td></tr>`;

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>CFO Receipt ${escapeHtml(receipt?.receiptNumber || '')}</title>
  <style>
    @page { margin: 12mm; }
    body { font-family: "Times New Roman", serif; color: #000; font-size: 14px; padding: 12px; }
    h1 { text-align: center; text-decoration: underline; margin: 0 0 14px; }
    .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 20px; margin-bottom: 12px; }
    table { width: 100%; border-collapse: collapse; border: 1px solid #000; }
    th, td { border: 1px solid #000; padding: 7px; font-size: 12px; }
    th { background: #1f2937; color: #fff; }
    .t-c { text-align: center; }
    .t-r { text-align: right; }
    .total { display: flex; justify-content: flex-end; margin-top: 12px; }
    .total-box { border: 2px solid #000; padding: 6px 14px; font-weight: bold; }
  </style>
</head>
<body>
  <h1>Payment Receipt</h1>
  <div class="meta">
    <div><strong>Receipt No:</strong> ${escapeHtml(receipt?.receiptNumber || '-')}</div>
    <div><strong>Date:</strong> ${escapeHtml(
      receipt?.createdAt ? new Date(receipt.createdAt).toLocaleDateString() : '-'
    )}</div>
    <div><strong>Hospital:</strong> ${escapeHtml(receipt?.hospitalName || '-')}</div>
    <div><strong>Total Claims:</strong> ${escapeHtml(String(receipt?.claimCount || 0))}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>No</th>
        <th>Claim ID</th>
        <th>Patient Name</th>
        <th>Insured ID</th>
        <th>Payable Amount (LAK)</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="total">
    <div class="total-box">Total: ${formatCellNum(receipt?.totalPayableAmount || 0)} LAK</div>
  </div>
</body>
</html>`;
}

function printHtmlDocument(html) {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 500);
  }, 0);
}

export default function CfoReceiptPrint({ open, onClose, receipt }) {
  const claims = Array.isArray(receipt?.claims) ? receipt.claims : [];

  const handlePrint = useCallback(() => {
    const html = buildReceiptHtml(receipt);
    printHtmlDocument(html);
  }, [receipt]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogContent>
        <Box sx={{ maxWidth: 960, mx: 'auto', p: 1 }}>
          <Typography variant="h4" align="center" sx={{ textDecoration: 'underline', mb: 2 }}>
            Payment Receipt
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 1.5,
              mb: 2,
            }}
          >
            <Typography variant="body2">
              <strong>Receipt No:</strong> {receipt?.receiptNumber || '-'}
            </Typography>
            <Typography variant="body2">
              <strong>Date:</strong>{' '}
              {receipt?.createdAt ? new Date(receipt.createdAt).toLocaleDateString() : '-'}
            </Typography>
            <Typography variant="body2">
              <strong>Hospital:</strong> {receipt?.hospitalName || '-'}
            </Typography>
            <Typography variant="body2">
              <strong>Total Claims:</strong> {receipt?.claimCount || 0}
            </Typography>
          </Box>

          <TableContainer sx={{ border: '1px solid #000' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="center">No</TableCell>
                  <TableCell>Claim ID</TableCell>
                  <TableCell>Patient Name</TableCell>
                  <TableCell>Insured ID</TableCell>
                  <TableCell align="right">Payable Amount (LAK)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {claims.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No claims found.
                    </TableCell>
                  </TableRow>
                ) : (
                  claims.map((row, idx) => (
                    <TableRow key={row._id || `${row.claimId}-${idx}`}>
                      <TableCell align="center">{idx + 1}</TableCell>
                      <TableCell>{row.claimId || '-'}</TableCell>
                      <TableCell>{row.patientName || '-'}</TableCell>
                      <TableCell>{row.insuredId || '-'}</TableCell>
                      <TableCell align="right">{formatCellNum(row.payableAmount || 0)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.5 }}>
            <Box sx={{ border: '2px solid #000', px: 2, py: 0.75, fontWeight: 700 }}>
              Total: {formatCellNum(receipt?.totalPayableAmount || 0)} LAK
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
        <Button variant="contained" onClick={handlePrint}>
          Download Receipt
        </Button>
      </DialogActions>
    </Dialog>
  );
}

CfoReceiptPrint.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  receipt: PropTypes.object,
};
