// ----------------------------------------------------------------------

export const EXTRACTION_META_KEYS = ['document_errors', 'document_warnings', 'document_suggestions'];

export function isSkippedExtractionValue(value) {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string') {
    return value.trim() === '';
  }

  if (Array.isArray(value)) {
    return value.length === 0 || value.every((item) => isSkippedExtractionValue(item));
  }

  if (typeof value === 'object') {
    const values = Object.values(value);
    return values.length === 0 || values.every((nestedValue) => isSkippedExtractionValue(nestedValue));
  }

  return false;
}

/**
 * Shared rules for "no extraction" message and which fields to list.
 *
 * @returns {{ showNoExtractionMessage: boolean, entries: Array<[string, unknown]> }}
 */
export function getExtractionDisplayState(document, overallStatus) {
  const empty = { showNoExtractionMessage: false, entries: [] };
  if (!document) {
    return empty;
  }

  const isTerminal = overallStatus === 'COMPLETED' || overallStatus === 'FAILED';
  const ef = document.extracted_fields;

  if (isTerminal && (ef === null || ef === undefined)) {
    return { showNoExtractionMessage: true, entries: [] };
  }

  if (ef && typeof ef === 'object' && !Array.isArray(ef)) {
    const entries = Object.entries(ef).filter(
      ([key, value]) => !EXTRACTION_META_KEYS.includes(key) && !isSkippedExtractionValue(value)
    );

    if (isTerminal && entries.length === 0) {
      return { showNoExtractionMessage: true, entries: [] };
    }

    return { showNoExtractionMessage: false, entries };
  }

  if (isTerminal) {
    return { showNoExtractionMessage: true, entries: [] };
  }

  return empty;
}
