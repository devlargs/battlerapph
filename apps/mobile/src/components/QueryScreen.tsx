import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { ErrorScreen, NotFoundScreen } from './fallbacks';
import { Loading } from './ui';

export function QueryScreen<T>({
  query,
  children,
}: {
  query: Pick<UseQueryResult<T | null>, 'data' | 'isPending' | 'isError' | 'refetch'>;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorScreen onRetry={() => void query.refetch()} />;
  if (query.data == null) return <NotFoundScreen />;
  return <>{children(query.data)}</>;
}
