import type { ReactNode } from 'react';
import type { Paginated } from '@/api/types';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { Pagination } from './Pagination';
import { Table, type Column } from './Table';

/** The slice of a TanStack Query result this component needs, so it works with any list endpoint. */
interface ListQuery<T> {
  data?: Paginated<T>;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
  refetch: () => unknown;
}

interface PaginatedTableProps<T> {
  query: ListQuery<T>;
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  onPageChange: (page: number) => void;
  caption: string;
  emptyTitle: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

/** Loading skeleton, error state, empty state, table and pagination in one reusable block. */
export function PaginatedTable<T>({
  query,
  columns,
  rowKey,
  onPageChange,
  caption,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: PaginatedTableProps<T>) {
  const { data, isPending, isError, error, isFetching, refetch } = query;

  return (
    <Card padded={false} aria-busy={isFetching}>
      {isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isFetching} />
      ) : isPending ? (
        <Table columns={columns} rows={[]} rowKey={rowKey} caption={caption} loading />
      ) : data && data.items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      ) : data ? (
        <>
          <Table columns={columns} rows={data.items} rowKey={rowKey} caption={caption} />
          <div className="border-t border-line">
            <Pagination meta={data.meta} onPageChange={onPageChange} disabled={isFetching} />
          </div>
        </>
      ) : null}
    </Card>
  );
}
