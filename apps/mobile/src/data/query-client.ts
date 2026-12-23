import { AppState, type AppStateStatus } from 'react-native';
import { QueryClient, focusManager } from '@tanstack/react-query';
import { apiQueryDefaults } from '@battlerapph/data';

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: apiQueryDefaults.staleTime,
        gcTime: apiQueryDefaults.gcTime,
        retry: apiQueryDefaults.retry,
        refetchOnWindowFocus: true,
      },
    },
  });
}

export function isForeground(status: AppStateStatus): boolean {
  return status === 'active';
}

export function refetchOnForeground(): () => void {
  const subscription = AppState.addEventListener('change', (status) => {
    focusManager.setFocused(isForeground(status));
  });
  return () => subscription.remove();
}
