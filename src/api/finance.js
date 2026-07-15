import useSWR from 'swr';
import { useMemo } from 'react';
// utils
import axios, { fetcher, endpoints } from 'src/utils/axios';

// ----------------------------------------------------------------------

export function useGetFinanceDetails(patientId) {
  const URL = patientId ? endpoints.finance.details(patientId) : null;

  const { data, isLoading, error, isValidating, mutate } = useSWR(URL, fetcher);

  const memoizedValue = useMemo(
    () => ({
      finance: data?.finance,
      financeLoading: isLoading,
      financeError: error,
      financeValidating: isValidating,
      mutateFinance: mutate,
    }),
    [data, error, isLoading, isValidating, mutate]
  );

  return memoizedValue;
}

// ----------------------------------------------------------------------
// Mutations

export async function processFinancePayment(patientId) {
  const res = await axios.post(endpoints.finance.process, { patientId });
  return res.data;
}
