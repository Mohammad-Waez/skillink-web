import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { PendingActions } from '@/api/types';
import { useToast } from '@/components/ui/Toast';
import { showBrowserNotification } from '@/lib/notifications';
import { PENDING_META } from './pendingConfig';

const POLL_MS = 30_000;

const PendingContext = createContext<UseQueryResult<PendingActions> | null>(null);

/**
 * Polls GET /me/pending every 30 seconds. TanStack Query pauses the interval while the tab
 * is hidden and refetches when it regains focus. When a count goes UP versus the previous
 * poll a toast is shown; the first load never toasts.
 */
export function PendingProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const query = useQuery({
    queryKey: qk.pending,
    queryFn: clientApi.getPending,
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: 'always',
    staleTime: 0,
  });

  const previous = useRef<PendingActions | null>(null);
  const { data } = query;

  useEffect(() => {
    if (!data) return;
    const before = previous.current;
    previous.current = data;
    if (!before) return;
    for (const meta of PENDING_META) {
      if (data[meta.key].count > before[meta.key].count) {
        toast.info(meta.toast);
        showBrowserNotification(meta.toast);
      }
    }
  }, [data, toast]);

  return <PendingContext.Provider value={query}>{children}</PendingContext.Provider>;
}

export function usePending(): UseQueryResult<PendingActions> {
  const ctx = useContext(PendingContext);
  if (!ctx) throw new Error('usePending must be used inside <PendingProvider>');
  return ctx;
}
