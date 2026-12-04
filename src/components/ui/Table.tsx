import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Skeleton } from './Skeleton';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Hide this column below the md breakpoint to keep phones readable. */
  hideOnMobile?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  caption?: string;
  loading?: boolean;
  /** Number of skeleton rows while loading. */
  skeletonRows?: number;
}

export function Table<T>({ columns, rows, rowKey, caption, loading, skeletonRows = 5 }: TableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-line text-start text-xs font-semibold text-muted">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn('px-4 py-3 text-start font-semibold', c.hideOnMobile && 'hidden md:table-cell', c.className)}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: skeletonRows }, (_, i) => (
                <tr key={i} className="border-b border-line/70 last:border-0">
                  {columns.map((c) => (
                    <td key={c.key} className={cn('px-4 py-3.5', c.hideOnMobile && 'hidden md:table-cell')}>
                      <Skeleton className="h-4 w-full max-w-[9rem]" />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <tr key={rowKey(row)} className="border-b border-line/70 transition-colors last:border-0 hover:bg-surface-2/60">
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={cn('px-4 py-3.5 align-middle', c.hideOnMobile && 'hidden md:table-cell', c.className)}
                    >
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
