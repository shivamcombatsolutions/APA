import { useState, useEffect, useMemo, useCallback, forwardRef, useImperativeHandle } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Stack,
  Alert,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import { fetchPolicyCoverage } from 'src/api/policy-coverage';

// ----------------------------------------------------------------------

function parseNum(v) {
  if (v === null || v === undefined || v === '') return 0;
  const n = Number(String(v).replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/** Display limit for a coverage row (schema: value_type N = numeric, T = text). */
function getCoverageLimit(row) {
  if (!row || typeof row !== 'object') {
    return { kind: 'text', text: '—' };
  }
  if (String(row.value_type || '').toUpperCase() === 'T') {
    return { kind: 'text', text: row.tx_value || row.cover_name_en || '—' };
  }
  const cap = parseNum(row.cover_amount);
  const lim = parseNum(row.limit_amount);
  const use = lim > 0 ? lim : cap;
  return { kind: 'amount', value: use, symbol: row.currency_symbol || 'LAK' };
}

/** Stable key per row (same benefit name can exist under different cover types). */
function rowKey(coverType, row, index) {
  return `${String(coverType || 'UNK').toUpperCase()}::${row.cover_name_en || 'row'}::${index}`;
}

const COVER_TYPE_ORDER = ['IPD', 'OPD', 'PA', 'LIFE', 'EXT', 'CP', 'DC', 'FN', 'OC', 'MT', 'IV'];

const COVER_TYPE_SECTION_LABEL = {
  IPD: 'IPD',
  OPD: 'OPD',
  PA: 'PA (Personal Accident)',
  LIFE: 'LIFE',
  EXT: 'Extension',
  CP: 'Health checkups',
  DC: 'Dental',
  FN: 'Fitness',
  OC: 'Optical',
  MT: 'Maternity',
  IV: 'Influenza vaccine',
};

function sectionHeading(coverType) {
  const t = String(coverType || '').toUpperCase();
  return COVER_TYPE_SECTION_LABEL[t] ? `# ${COVER_TYPE_SECTION_LABEL[t]}` : `# ${t}`;
}

/** Same column widths for every section table (IPD, OPD, …) so columns line up visually. */
function PolicyCoverageTableColgroup() {
  return (
    <colgroup>
      <col style={{ width: '3%' }} />
      <col style={{ width: '23%' }} />
      <col style={{ width: '7%' }} />
      <col style={{ width: '7%' }} />
      <col style={{ width: '14%' }} />
      <col style={{ width: '14%' }} />
      <col style={{ width: '11%' }} />
      <col style={{ width: '11%' }} />
      <col style={{ width: '10%' }} />
    </colgroup>
  );
}

/**
 * Maps invoice extracted_fields to a suggested amount per policy line (keyword + cover_type).
 */
function suggestedAmountForCoverName(coverNameEn, extracted, coverType) {
  const name = String(coverNameEn ?? '').toLowerCase();
  const ct = String(coverType || '').toUpperCase();

  const pick = (...keys) => keys.reduce((sum, k) => sum + parseNum(extracted?.[k]), 0);

  if (ct === 'OPD') {
    if (/maximum limit per visit|visit per day|per year|outpatient/i.test(name)) {
      return pick(
        'net_amount',
        'item_amount',
        'physician_evaluation_and_management_service',
        'drugs_and_parenteral_nutrition',
        'outpatient_medication',
        'health_professional_fees'
      );
    }
    return pick('net_amount', 'item_amount');
  }

  if (ct === 'PA') {
    if (
      /medical expense|caused by accident/i.test(name) &&
      !/motorcycle|funeral|death|disability|disablement/i.test(name)
    ) {
      return pick('net_amount', 'item_amount', 'health_professional_fees');
    }
    return 0;
  }

  const rules = [
    {
      test: () => /room.*board|board.*room|room and board/i.test(name),
      amount: () => 0,
    },
    {
      test: () => /i\.?\s*c\.?\s*u|intensive care/i.test(name),
      amount: () => 0,
    },
    {
      test: () => /general expense/i.test(name),
      amount: () => pick('nursing_and_midwifery_charge'),
    },
    {
      test: () => /surgery|surgeon|doctor fee/i.test(name) && !/visit/i.test(name),
      amount: () => pick('health_professional_fees'),
    },
    {
      test: () => /operating|operation theatre|theatre/i.test(name),
      amount: () => 0,
    },
    {
      test: () => /anesthetic|anaesthetic/i.test(name),
      amount: () => 0,
    },
    {
      test: () => /x-?ray|lab|laboratory|diagnosis/i.test(name),
      amount: () => 0,
    },
    {
      test: () => /doctor'?s?\s+visit|visit per day|physician visit|in-?hospital/i.test(name),
      amount: () => pick('physician_evaluation_and_management_service'),
    },
    {
      test: () => /emergency|opd|accidental medical/i.test(name),
      amount: () => pick('drugs_and_parenteral_nutrition', 'outpatient_medication'),
    },
    {
      test: () => /ambulance/i.test(name),
      amount: () => 0,
    },
    {
      test: () => /discharge/i.test(name),
      amount: () => 0,
    },
    {
      test: () => /medication|drug|pharmacy/i.test(name),
      amount: () => pick('drugs_and_parenteral_nutrition', 'outpatient_medication'),
    },
  ];

  for (const r of rules) {
    if (r.test()) return r.amount();
  }
  return 0;
}

function computeCoverParts(invoiceAmount, limitAmount) {
  const inv = Math.max(0, invoiceAmount);
  const lim = Math.max(0, limitAmount);
  if (lim <= 0) {
    return { apaCover: 0, noCover: inv };
  }
  const apaCover = Math.min(inv, lim);
  const noCover = Math.max(0, inv - lim);
  return { apaCover, noCover };
}

function formatMoney(n, symbol) {
  const num = typeof n === 'number' ? n : parseNum(n);
  if (!Number.isFinite(num)) {
    return '—';
  }
  const s = symbol || 'LAK';
  return `${num.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${s}`;
}

function formatApiScalar(v) {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'object') return '—';
  return String(v);
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function getSurgeryRateMatch(row, coverType, medicalReportFields) {
  const surgeryDetails = Array.isArray(medicalReportFields?.surgery_details)
    ? medicalReportFields.surgery_details
    : [];

  if (!surgeryDetails.length) {
    return null;
  }

  const name = normalizeText(row?.cover_name_en);
  const type = normalizeText(coverType);

  if (!name) {
    return null;
  }

  let bestMatch = null;

  surgeryDetails.forEach((detail) => {
    const rate = parseNum(detail?.maximum_benefit_rate);
    if (rate <= 0) {
      return;
    }

    const description = normalizeText(detail?.surgery_description);
    const surgeryType = normalizeText(detail?.surgery_type);
    const sourceText = normalizeText(detail?.source_text);

    let score = 0;

    if (description && (name.includes(description) || description.includes(name))) {
      score = Math.max(score, 3);
    }

    if (surgeryType && name.includes(surgeryType)) {
      score = Math.max(score, 2);
    }

    if (description && sourceText && name.includes('surgery') && sourceText.includes(description)) {
      score = Math.max(score, 1);
    }

    if (type === 'IPD' && surgeryType) {
      score = Math.max(score, score);
    }

    if (
      score > 0 &&
      (!bestMatch ||
        score > bestMatch.score ||
        (score === bestMatch.score && rate > bestMatch.maximumBenefitRate))
    ) {
      bestMatch = {
        score,
        maximumBenefitRate: rate,
        surgeryDescription: detail?.surgery_description || '',
        surgeryType: detail?.surgery_type || '',
      };
    }
  });

  return bestMatch;
}

// ----------------------------------------------------------------------

export const PolicyCoverageTable = forwardRef(function PolicyCoverageTable(
  { policyId, extractedFields, medicalReportFields, dischargeFields },
  ref
) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [amountOverrides, setAmountOverrides] = useState({});
  const [hospitalName, setHospitalName] = useState('');
  const [nights, setNights] = useState('');
  /** When true, list every row returned by /health/coverage (not only hospital: 1). */
  const [showAllCoverageLines, setShowAllCoverageLines] = useState(true);

  const extractedStayValue = useMemo(() => {
    const stay =
      dischargeFields?.total_stay_days ??
      dischargeFields?.total_stay ??
      extractedFields?.length_of_stay ??
      extractedFields?.hospital_nights;

    if (stay === undefined || stay === null || String(stay).trim() === '') {
      return '';
    }

    return String(stay);
  }, [dischargeFields, extractedFields]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!policyId) {
        setRows([]);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPolicyCoverage(policyId);
        const raw = Array.isArray(data) ? data : [];
        if (!cancelled) {
          setRows(raw.filter((r) => r != null && typeof r === 'object' && !Array.isArray(r)));
        }
      } catch (e) {
        if (!cancelled) {
          setError(e?.error?.message || e?.message || 'Failed to load policy coverage');
          setRows([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [policyId]);

  /** Default: only hospital: 1. Optional: full API payload for manual review. */
  const linesForSections = useMemo(() => {
    const ok = (r) => r != null && typeof r === 'object' && !Array.isArray(r);
    const list = rows.filter(ok);
    return showAllCoverageLines ? list : list.filter((r) => String(r.hospital) === '1');
  }, [rows, showAllCoverageLines]);

  const sections = useMemo(() => {
    const byType = new Map();
    linesForSections.forEach((row) => {
      if (!row || typeof row !== 'object') return;
      const t = String(row.cover_type || 'OTHER').toUpperCase();
      if (!byType.has(t)) byType.set(t, []);
      byType.get(t).push(row);
    });
    const types = [...byType.keys()].sort((a, b) => {
      const ia = COVER_TYPE_ORDER.indexOf(a);
      const ib = COVER_TYPE_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return types.map((cover_type) => ({
      cover_type,
      rows: byType.get(cover_type),
    }));
  }, [linesForSections]);

  const initialAmounts = useMemo(() => {
    const next = {};
    const extracted =
      extractedFields && typeof extractedFields === 'object' && !Array.isArray(extractedFields)
        ? extractedFields
        : {};
    sections.forEach((sec) => {
      const secRows = Array.isArray(sec?.rows) ? sec.rows : [];
      secRows.forEach((row, idx) => {
        if (!row || typeof row !== 'object') return;
        const k = rowKey(sec.cover_type, row, idx);
        let v = 0;
        try {
          v = suggestedAmountForCoverName(row.cover_name_en, extracted, sec.cover_type);
        } catch {
          v = 0;
        }
        next[k] = Number.isFinite(v) ? v : 0;
      });
    });
    return next;
  }, [sections, extractedFields]);

  useEffect(() => {
    setAmountOverrides({});
  }, [policyId, extractedFields, showAllCoverageLines]);

  useEffect(() => {
    const hospital =
      medicalReportFields?.facility_name ??
      dischargeFields?.hospital_name ??
      dischargeFields?.facility_name ??
      extractedFields?.hospital_name;

    if (hospital !== undefined && hospital !== null && String(hospital).trim() !== '') {
      setHospitalName(String(hospital));
    }
  }, [medicalReportFields, dischargeFields, extractedFields]);

  useEffect(() => {
    if (extractedStayValue) {
      setNights(extractedStayValue);
    }
  }, [extractedStayValue]);

  const handleAmountChange = useCallback((key, raw) => {
    const v = parseNum(raw);
    setAmountOverrides((prev) => ({ ...prev, [key]: v }));
  }, []);

  const [discountOverrides, setDiscountOverrides] = useState({});

  const handleDiscountChange = useCallback((key, raw) => {
    const v = parseNum(raw);
    const safe = Math.min(Math.max(v, 0), 100);
    setDiscountOverrides((prev) => ({ ...prev, [key]: safe }));
  }, []);

  const getInvoiceAmount = useCallback(
    (key) => {
      if (Object.prototype.hasOwnProperty.call(amountOverrides, key)) {
        const o = amountOverrides[key];
        const n = typeof o === 'number' ? o : parseNum(o);
        return Number.isFinite(n) ? n : 0;
      }
      const d = initialAmounts[key];
      const n = typeof d === 'number' ? d : parseNum(d);
      return Number.isFinite(n) ? n : 0;
    },
    [amountOverrides, initialAmounts]
  );

  const getDiscountRate = useCallback(
    (key, row, coverType) => {
      if (Object.prototype.hasOwnProperty.call(discountOverrides, key)) {
        const overrideValue = parseNum(discountOverrides[key]);
        return Math.min(Math.max(overrideValue, 0), 100);
      }
      const match = getSurgeryRateMatch(row, coverType, medicalReportFields);
      return match?.maximumBenefitRate || 0;
    },
    [discountOverrides, medicalReportFields]
  );

  const getLinesForSave = useCallback(() => {
    const out = [];
    sections.forEach((sec) => {
      const secRows = Array.isArray(sec?.rows) ? sec.rows : [];
      secRows.forEach((row, index) => {
        if (!row || typeof row !== 'object') return;
        const key = rowKey(sec.cover_type, row, index);
        const limit = getCoverageLimit(row);
        const inv = parseNum(getInvoiceAmount(key));
        if (inv <= 0) return;
        const discountRate = getDiscountRate(key, row, sec.cover_type);
        const discountedInvoice = Math.max(0, inv - (inv * discountRate) / 100);
        const { apaCover, noCover } =
          limit.kind === 'amount'
            ? computeCoverParts(discountedInvoice, limit.value)
            : { apaCover: 0, noCover: inv };
        const sym = row.currency_symbol || 'LAK';
        out.push({
          coverType: String(row.cover_type || sec.cover_type || ''),
          coverNameEn: row.cover_name_en != null ? String(row.cover_name_en) : '',
          maxDay: row.max_day,
          maxVisit: row.max_visit,
          hospital: row.hospital,
          valueType: row.value_type,
          coverageKind: limit.kind,
          coverageText: limit.kind === 'text' ? limit.text : '',
          coverageAmount: limit.kind === 'amount' ? limit.value : undefined,
          currencySymbol: sym,
          coverAmount: parseNum(row.cover_amount),
          limitAmount: parseNum(row.limit_amount),
          discountRate,
          invoiceAmount: inv,
          discountedInvoiceAmount: discountedInvoice,
          apaCover,
          noCover,
        });
      });
    });
    return out;
  }, [sections, getDiscountRate, getInvoiceAmount]);

  const getFormValues = useCallback(
    () => ({
      hospitalName: hospitalName.trim(),
      nights: nights === '' ? '' : parseNum(nights),
      extractedNights: extractedStayValue === '' ? '' : parseNum(extractedStayValue),
    }),
    [hospitalName, nights, extractedStayValue]
  );

  useImperativeHandle(ref, () => ({ getLinesForSave, getFormValues }), [getFormValues, getLinesForSave]);

  if (!policyId) {
    return (
      <Card>
        <CardContent>
          <Typography variant="subtitle2" color="text.secondary">
            Policy number is required to load coverage limits.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              fullWidth
              size="small"
              label="Hospital name"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
            />
            <TextField
              size="small"
              type="number"
              label="Night spend in hospital"
              value={nights}
              onChange={(e) => setNights(e.target.value)}
              placeholder="0"
              sx={{ minWidth: { xs: '100%', sm: 220 } }}
              helperText={
                extractedStayValue ? `Extracted days spent in hospital: ${extractedStayValue}` : ' '
              }
            />
          </Stack>

          {error && <Alert severity="error">{error}</Alert>}

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
              <CircularProgress size={32} />
            </Box>
          ) : sections.length === 0 ? (
            <Alert severity="info">
              {showAllCoverageLines
                ? 'No coverage rows returned for this policy.'
                : 'No claim lines with hospital: 1. Turn on “Show all lines” to edit every row from the API.'}
            </Alert>
          ) : (
            sections.map((sec, secIndex) => (
              <Box key={sec.cover_type}>
                <Typography variant="h6" sx={{ mb: 1.5, mt: secIndex > 0 ? 3 : 0 }}>
                  {sectionHeading(sec.cover_type)}
                </Typography>
                <TableContainer
                  sx={{
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1,
                    overflowX: 'auto',
                    width: '100%',
                  }}
                >
                  <Table
                    size="small"
                    sx={{
                      tableLayout: 'fixed',
                      width: '100%',
                      minWidth: 980,
                    }}
                  >
                    <PolicyCoverageTableColgroup />
                    <TableHead>
                      <TableRow sx={{ bgcolor: (t) => t.palette.warning.lighter }}>
                        <TableCell>
                          <Typography variant="subtitle2">#</Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="subtitle2">Cover name</Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Typography variant="subtitle2">Max day</Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Typography variant="subtitle2">Max visit</Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Typography variant="subtitle2">Coverage</Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Typography variant="subtitle2">Amount / invoice</Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Typography variant="subtitle2">Discount %</Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Typography variant="subtitle2">APA Cover</Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Typography variant="subtitle2">No Cover</Typography>
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {(Array.isArray(sec.rows) ? sec.rows : []).map((row, index) => {
                      if (!row || typeof row !== 'object') return null;
                      const key = rowKey(sec.cover_type, row, index);
                      const limit = getCoverageLimit(row);
                      const inv = parseNum(getInvoiceAmount(key));
                      const discountRate = getDiscountRate(key, row, sec.cover_type);
                      const discountedInvoice = Math.max(0, inv - (inv * discountRate) / 100);
                      const { apaCover, noCover } =
                        limit.kind === 'amount'
                          ? computeCoverParts(discountedInvoice, limit.value)
                          : { apaCover: 0, noCover: inv };
                      const sym = row.currency_symbol || 'LAK';
                      const rawCap = parseNum(row.cover_amount);
                      const rawLim = parseNum(row.limit_amount);

                      return (
                        <TableRow key={key} hover>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                              {row.cover_name_en != null ? String(row.cover_name_en) : ''}
                            </Typography>
                            {showAllCoverageLines && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: 'block', mt: 0.5 }}
                              >
                                {/* reduce={formatApiScalar(row.reduce_amount)} · value_type=
                                {formatApiScalar(row.value_type)} */}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell align="left">
                            <Typography variant="body2">{formatApiScalar(row.max_day)}</Typography>
                          </TableCell>
                          <TableCell align="left">
                            <Typography variant="body2">
                              {formatApiScalar(row.max_visit)}
                            </Typography>
                          </TableCell>
                          <TableCell align="left">
                            {limit.kind === 'text' ? (
                              <Typography variant="body2">{limit.text}</Typography>
                            ) : (
                              <>
                                <Typography variant="body2" fontWeight={600}>
                                  {formatMoney(limit.value, sym)}
                                </Typography>
                                {/* <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ display: 'block', mt: 0.25 }}
                                >
                                  cover_amount {formatMoney(rawCap, sym)}
                                  {rawLim > 0 && (
                                    <>
                                      {' '}
                                      · limit_amount {formatMoney(rawLim, sym)}
                                    </>
                                  )}
                                </Typography> */}
                              </>
                            )}
                          </TableCell>
                          <TableCell align="left">
                            <TextField
                              fullWidth
                              size="small"
                              type="number"
                              value={getInvoiceAmount(key) ?? ''}
                              onChange={(e) => handleAmountChange(key, e.target.value)}
                              inputProps={{ step: 'any' }}
                            />
                          </TableCell>
                          <TableCell align="left">
                            <TextField
                              fullWidth
                              size="small"
                              type="number"
                              value={discountRate}
                              onChange={(e) => handleDiscountChange(key, e.target.value)}
                              inputProps={{ min: 0, max: 100, step: 'any' }}
                              InputProps={{
                                endAdornment: <InputAdornment position="end">%</InputAdornment>,
                              }}
                            />
                          </TableCell>
                          <TableCell align="left" sx={{ bgcolor: 'action.hover' }}>
                            <Typography variant="body2">
                              {limit.kind === 'amount' ? formatMoney(apaCover, sym) : '—'}
                            </Typography>
                          </TableCell>
                          <TableCell align="left" sx={{ bgcolor: 'action.hover' }}>
                            <Typography variant="body2">
                              {limit.kind === 'amount' ? formatMoney(noCover, sym) : '—'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            ))
          )}
        </Stack>
      </CardContent>
    </Card>
  );
});

PolicyCoverageTable.displayName = 'PolicyCoverageTable';
