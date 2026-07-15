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
import Grid from '@mui/material/Unstable_Grid2';

// ----------------------------------------------------------------------

const GREEN = '#006400';

function formatCellNum(v) {
  if (v === null || v === undefined || v === '') return '—';
  const n = Number(String(v).replace(/,/g, ''));
  if (!Number.isFinite(n)) return String(v);
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

/**
 * Map a line to IPD | OPD | PA. Handles camelCase/snake_case and common API variants
 * so rows are not dropped from the payment table.
 */
function getCoverBucket(line) {
  const raw = line?.coverType ?? line?.cover_type ?? '';
  let u = String(raw).toUpperCase().trim().replace(/\s+/g, ' ');
  if (!u) {
    const name = String(line?.coverNameEn ?? line?.cover_name_en ?? '').toUpperCase();
    if (/\bOPD\b|OUTPATIENT/.test(name)) u = 'OPD';
    else if (/\bIPD\b|INPATIENT|IN-?HOSPITAL/.test(name)) u = 'IPD';
    else if (/\bPA\b|PERSONAL ACCIDENT/.test(name)) u = 'PA';
  }
  if (!u) return null;
  if (u === 'IPD' || u.startsWith('IPD')) return 'IPD';
  if (u === 'OPD' || u.startsWith('OPD')) return 'OPD';
  if (u === 'PA' || u.startsWith('PA') || u.includes('PERSONAL ACCIDENT') || u === 'P.A.' || u === 'P.A')
    return 'PA';
  return null;
}

/** One row per cover type (IPD, OPD, PA) with summed amounts. */
function aggregateLinesByCoverType(lines) {
  const list = Array.isArray(lines) ? lines.filter((l) => l != null && typeof l === 'object') : [];
  const byType = new Map();
  list.forEach((line) => {
    const bucket = getCoverBucket(line);
    if (!bucket) return;
    if (!byType.has(bucket)) {
      byType.set(bucket, {
        coverType: bucket,
        sumCoverage: 0,
        sumInvoice: 0,
        sumApa: 0,
      });
    }
    const a = byType.get(bucket);
    const kind = line?.coverageKind ?? line?.coverage_kind;
    const cAmt = line?.coverageAmount ?? line?.coverage_amount;
    if (kind === 'amount' && cAmt != null) {
      a.sumCoverage += Number(cAmt) || 0;
    }
    const inv = line?.invoiceAmount ?? line?.invoice_amount;
    const apa = line?.apaCover ?? line?.apa_cover;
    a.sumInvoice += Number(inv) || 0;
    a.sumApa += Number(apa) || 0;
  });

  const priority = ['IPD', 'OPD', 'PA'];
  const ordered = priority.filter((k) => byType.has(k));

  return ordered.map((k) => byType.get(k));
}

function escapeHtml(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Standalone HTML for printing (MUI Dialog content often prints blank — browsers
 * don't apply portal/emotion styles reliably to the print output).
 */
function buildPaymentRequestPrintDocument({
  rq,
  reqDate,
  policyNoDisplay,
  claimIdDisplay,
  patientName,
  companyName,
  treatmentDate,
  aggregatedRows,
  totalPayable,
  bankFooter,
}) {
  const rowHtml = aggregatedRows.length
    ? aggregatedRows
        .map(
          (row, i) => `
        <tr>
          <td class="t-c">${i + 1}</td>
          <td class="t-c t-bold">${escapeHtml(row.coverType)}</td>
          <td class="t-r">${formatCellNum(row.sumCoverage)}</td>
          <td class="t-r">${formatCellNum(row.sumInvoice)}</td>
          <td class="t-r">${formatCellNum(row.sumApa)}</td>
        </tr>`
        )
        .join('')
    : `<tr><td colspan="5" class="t-c" style="padding:16px">No coverage lines stored for this claim.</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>Payment Request</title>
<style>
  @page { margin: 12mm; size: auto; }
  body { margin: 0; padding: 16px; font-family: "Times New Roman", Times, serif; color: #000; font-size: 14px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  h1 { text-align: center; font-size: 22px; font-weight: 600; text-decoration: underline; margin: 0 0 16px; }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 24px;
    margin-bottom: 16px;
    align-items: start;
  }
  .meta-item { font-size: 14px; line-height: 1.5; word-break: break-word; }
  .meta-item strong { margin-right: 6px; white-space: nowrap; }
  @media (max-width: 480px) {
    .meta-grid { grid-template-columns: 1fr; }
  }
  table { width: 100%; border-collapse: collapse; border: 1px solid #000; table-layout: fixed; }
  th, td { border: 1px solid #000; padding: 8px 6px; font-size: 12px; vertical-align: middle; }
  th { background: #006400; color: #fff; font-weight: 700; }
  .t-r { text-align: right; }
  .t-c { text-align: center; }
  .t-bold { font-weight: 700; }
  .total-wrap { display: flex; justify-content: flex-end; margin: 12px 0 20px; }
  .total-box { border: 2px solid #000; padding: 6px 14px; font-weight: 700; font-size: 14px; }
  .bank { font-size: 13px; margin-top: 8px; }
</style>
</head>
<body>
  <h1>Payment Request</h1>
  <div class="meta-grid">
    <div class="meta-item"><strong>Claim Id No.:</strong> ${escapeHtml(claimIdDisplay)}</div>
    <div class="meta-item"><strong>RQ No:</strong> ${escapeHtml(rq)}</div>
    <div class="meta-item"><strong>Request Date:</strong> ${escapeHtml(reqDate)}</div>
    <div class="meta-item"><strong>Policy No:</strong> ${escapeHtml(policyNoDisplay)}</div>
    <div class="meta-item"><strong>Name:</strong> ${escapeHtml(patientName)}</div>
    <div class="meta-item"><strong>Claim Type:</strong> ${escapeHtml(companyName)}</div>
    <div class="meta-item"><strong>Treatment Date:</strong> ${escapeHtml(treatmentDate)}</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>No</th><th>Type</th><th>Coverage</th><th>Claim amount</th><th>payable amount</th>
      </tr>
    </thead>
    <tbody>${rowHtml}</tbody>
  </table>
  <div class="total-wrap">
    <div class="total-box">Total: ${formatCellNum(totalPayable)}</div>
  </div>
  <p class="bank">${escapeHtml(bankFooter)}</p>
</body>
</html>`;
}

function printHtmlDocument(html) {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('title', 'Payment Request Print');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = 'none';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    const w = window.open('', '_blank');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      w.focus();
      w.print();
      w.close();
    }
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  const cleanup = () => {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };

  setTimeout(() => {
    try {
      win?.focus();
      win?.print();
    } finally {
      setTimeout(cleanup, 500);
    }
  }, 0);
}

export default function FinancePaymentRequestPrint({ open, onClose, data, onPrint }) {
  const lines = Array.isArray(data?.policyCoverageLines) ? data.policyCoverageLines : [];
  const aggregatedRows = aggregateLinesByCoverType(lines);
  // Total matches the sum of visible IPD/OPD/PA rows (same as table payable column).
  const totalPayable = aggregatedRows.reduce((s, r) => s + (Number(r?.sumApa) || 0), 0);
  const rq = data?.paymentRequestNo || '—';
  const reqDate = data?.paymentRequestDate || '—';
  const policyNoDisplay = data?.policyNumber || '—';
  const claimIdDisplay = data?.claimId || '—';
  const bankFooter = `Bank Account: ${data?.accountName || '—'}(${data?.accountNumber || '—'}), ${data?.bankName || '—'}(LAK) , Phone number : ${data?.contactPhone || '—'}`;

  const handlePrint = useCallback(() => {
    if (onPrint) onPrint();
    const html = buildPaymentRequestPrintDocument({
      rq,
      reqDate,
      policyNoDisplay,
      claimIdDisplay,
      patientName: data?.patientName || '—',
      companyName: data?.companyName || '—',
      treatmentDate: data?.treatmentDate || '—',
      aggregatedRows,
      totalPayable,
      bankFooter,
    });
    printHtmlDocument(html);
  }, [
    onPrint,
    rq,
    reqDate,
    policyNoDisplay,
    claimIdDisplay,
    data?.patientName,
    data?.companyName,
    data?.treatmentDate,
    aggregatedRows,
    totalPayable,
    bankFooter,
  ]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      BackdropProps={{ sx: { '@media print': { display: 'none' } } }}
      PaperProps={{
        className: 'payment-request-dialog-paper',
        sx: {
          '@media print': {
            boxShadow: 'none',
            overflow: 'visible',
            maxWidth: '100%',
            m: 0,
          },
        },
      }}
    >
      <DialogContent
        sx={{
          '@media print': { p: 2 },
        }}
      >
        <Box
          id="payment-request-print-root"
          sx={{
            fontFamily: '"Times New Roman", Times, serif',
            color: '#000',
            maxWidth: 900,
            mx: 'auto',
            '@media print': { printColorAdjust: 'exact' },
          }}
        >
          <Typography
            component="h1"
            align="center"
            sx={{
              fontSize: 22,
              fontWeight: 600,
              textDecoration: 'underline',
              mb: 3,
              mt: 2,
              '@media print': { mb: 2 },
            }}
          >
            Payment Request
          </Typography>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            {[
              { k: 'claimId', label: 'Claim Id No.', value: claimIdDisplay },
              { k: 'rq', label: 'RQ No', value: rq },
              { k: 'reqDate', label: 'Request Date', value: reqDate },
              { k: 'policy', label: 'Policy No', value: policyNoDisplay },
              { k: 'name', label: 'Name', value: data?.patientName || '—' },
              { k: 'claimType', label: 'Claim Type', value: data?.companyName || '—' },
              { k: 'treat', label: 'Treatment Date', value: data?.treatmentDate || '—' },
            ].map(({ k, label, value }) => (
              <Grid key={k} xs={12} sm={6}>
                <Typography
                  variant="body2"
                  sx={{
                    display: 'block',
                    lineHeight: 1.5,
                    wordBreak: 'break-word',
                  }}
                >
                  <Box component="span" sx={{ fontWeight: 700, mr: 0.5, whiteSpace: 'nowrap' }}>
                    {label}:
                  </Box>
                  <Box component="span">{value}</Box>
                </Typography>
              </Grid>
            ))}
          </Grid>

          <TableContainer
            sx={{
              border: '1px solid #000',
              '@media print': { borderColor: '#000' },
            }}
          >
            <Table
              size="small"
              sx={{
                borderCollapse: 'collapse',
                '& .MuiTableBody-root .MuiTableCell-root': {
                  border: '1px solid #000',
                },
                '& .MuiTableBody-root .MuiTableRow-root:last-of-type .MuiTableCell-root': {
                  border: '1px solid #000 !important',
                },
              }}
            >
              <TableHead>
                <TableRow>
                  {['No', 'Type', 'Coverage', 'Claim amount', 'payable amount'].map((h) => (
                    <TableCell
                      key={h}
                      align={
                        h === 'No' || h === 'Type'
                          ? 'center'
                          : h.includes('amount') || h === 'Coverage'
                          ? 'right'
                          : 'left'
                      }
                      sx={{
                        bgcolor: GREEN,
                        color: '#fff',
                        fontWeight: 700,
                        border: '1px solid #000',
                        fontSize: 12,
                        py: 1,
                      }}
                    >
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {aggregatedRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ border: '1px solid #000', py: 2 }}>
                      No coverage lines stored for this claim.
                    </TableCell>
                  </TableRow>
                ) : (
                  aggregatedRows.map((row, i) => (
                    <TableRow key={`${row.coverType}-${i}`}>
                      <TableCell align="center" sx={{ border: '1px solid #000', fontSize: 12 }}>
                        {i + 1}
                      </TableCell>
                      <TableCell align="center" sx={{ border: '1px solid #000', fontSize: 12, fontWeight: 600 }}>
                        {row.coverType}
                      </TableCell>
                      <TableCell align="right" sx={{ border: '1px solid #000', fontSize: 12 }}>
                        {formatCellNum(row.sumCoverage)}
                      </TableCell>
                      <TableCell align="right" sx={{ border: '1px solid #000', fontSize: 12 }}>
                        {formatCellNum(row.sumInvoice)}
                      </TableCell>
                      <TableCell align="right" sx={{ border: '1px solid #000', fontSize: 12 }}>
                        {formatCellNum(row.sumApa)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, mb: 3 }}>
            <Box
              sx={{
                border: '2px solid #000',
                px: 2,
                py: 0.5,
                minWidth: 160,
                textAlign: 'right',
              }}
            >
              <Typography variant="body2" component="span" fontWeight={700} sx={{ mr: 1 }}>
                Total:
              </Typography>
              <Typography variant="body2" component="span" fontWeight={700}>
                {formatCellNum(totalPayable)}
              </Typography>
            </Box>
          </Box>

          <Typography variant="body2" sx={{ fontSize: 13 }}>
            {bankFooter}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions
        className="no-print"
        sx={{
          px: 3,
          pb: 2,
          gap: 1,
          flexWrap: 'wrap',
          '@media print': { display: 'none' },
        }}
      >
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
        <Button variant="contained" color="primary" onClick={handlePrint}>
          Print
        </Button>
      </DialogActions>
    </Dialog>
  );
}

FinancePaymentRequestPrint.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  data: PropTypes.object,
  onPrint: PropTypes.func,
};
