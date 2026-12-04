import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Paginated } from '@/api/types';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { Pagination } from './Pagination';
import { Skeleton } from './Skeleton';

interface ListQuery<T> {
  data?: Paginated<T>;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
  isPlaceholderData?: boolean;
  refetch: () => unknown;
}

interface PagedListProps<T> {
  query: ListQuery<T>;
  renderItem: (item: T) => ReactNode;
  itemKey: (item: T) => string | number;
  onPageChange: (page: number) => void;
  emptyTitle: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  emptyAction?: ReactNode;
  /** Optional client-side filter applied to the current page. */
  filter?: (item: T) => boolean;
}

/** Card list with loading skeletons, error and empty states, and pagination. */
export function PagedList<T>({
  query,
  renderItem,
  itemKey,
  onPageChange,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  filter,
}: PagedListProps<T>) {
  const { data, isError, error, isFetching, isPlaceholderData, refetch } = query;

  if (isError) {
    return (
      <Card>
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      </Card>
    );
  }
  if (!data) {
    return (
      <div className="space-y-3" aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  }
  const items = filter ? data.items.filter(filter) : data.items;
  if (items.length === 0) {
    return (
      <Card>
        <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} action={emptyAction} />
      </Card>
    );
  }
  return (
    <div aria-busy={isFetching} className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={itemKey(item)}>{renderItem(item)}</li>
        ))}
      </ul>
      <Card padded={false} className="mt-4">
        <Pagination meta={data.meta} onPageChange={onPageChange} disabled={isFetching} />
      </Card>
    </div>
  );
}
