import {
  useInfiniteQuery,
  useQuery,
  type DefaultError,
  type QueryKey,
  type UseInfiniteQueryOptions,
  type InfiniteData,
  type UseQueryOptions,
} from '@tanstack/react-query';

export function useAppQuery<TData, TKey extends QueryKey = QueryKey>(
  options: UseQueryOptions<TData, DefaultError, TData, TKey>
) {
  return useQuery({ ...options, refetchOnWindowFocus: true });
}

export function useAppInfiniteQuery<TPage, TKey extends QueryKey = QueryKey>(
  options: UseInfiniteQueryOptions<TPage, DefaultError, InfiniteData<TPage, unknown>, TKey, number>
) {
  return useInfiniteQuery({ ...options, refetchOnWindowFocus: true });
}
