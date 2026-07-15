import useSWR from 'swr';
import { useMemo } from 'react';
// utils
import axios, { fetcher, endpoints } from 'src/utils/axios';

// ----------------------------------------------------------------------

export function useGetClaimsList({ page = 1, limit = 10, search = '', status = 'all' } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (search?.trim()) params.set('search', search.trim());
  if (status && status !== 'all') params.set('status', status);

  const URL = `${endpoints.claims.list}?${params.toString()}`;

  const { data, isLoading, error, isValidating } = useSWR(URL, fetcher, {
    keepPreviousData: true,
  });

  const memoizedValue = useMemo(
    () => ({
      items: data?.items || [],
      pagination: data?.pagination || { page, limit, total: 0, totalPages: 1 },
      loading: isLoading,
      error,
      validating: isValidating,
    }),
    [data, error, isLoading, isValidating, page, limit]
  );

  return memoizedValue;
}

export function useGetEligibleReceiptClaims() {
  const { data, isLoading, error, isValidating, mutate } = useSWR(endpoints.claims.receiptsEligible, fetcher, {
    keepPreviousData: true,
  });

  return useMemo(
    () => ({
      items: data?.items || [],
      loading: isLoading,
      error,
      validating: isValidating,
      mutate,
    }),
    [data, error, isLoading, isValidating, mutate]
  );
}

export function useGetClaimReceipts() {
  const { data, isLoading, error, isValidating, mutate } = useSWR(endpoints.claims.receipts, fetcher, {
    keepPreviousData: true,
  });

  return useMemo(
    () => ({
      items: data?.items || [],
      loading: isLoading,
      error,
      validating: isValidating,
      mutate,
    }),
    [data, error, isLoading, isValidating, mutate]
  );
}

export async function createClaimReceipt(payload) {
  const res = await axios.post(endpoints.claims.receipts, payload);
  return res.data;
}

export async function getClaimReceiptDetails(receiptId) {
  const res = await axios.get(`${endpoints.claims.receipts}/${receiptId}`);
  return res.data?.receipt;
}
