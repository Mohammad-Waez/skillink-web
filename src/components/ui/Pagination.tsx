import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatNumber } from '@/lib/format';
import type { PageMeta } from '@/api/types';
import { cn } from '@/lib/cn';

interface PaginationProps {
  meta: PageMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/** Page numbers with ellipses: 1 … 4 5 6 … 12 */
function pageWindow(current: number, total: number): (number | 'gap-start' | 'gap-end')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | 'gap-start' | 'gap-end')[] = [1];
  const from = Math.max(2, current - 1);
  const to = Math.min(total - 1, current + 1);
  if (from > 2) pages.push('gap-start');
  for (let p = from; p <= to; p++) pages.push(p);
  if (to < total - 1) pages.push('gap-end');
  pages.push(total);
  return pages;
}

const pageButton =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-45';

export function Pagination({ meta, onPageChange, disabled }: PaginationProps) {
  const { page, totalPages, total } = meta;
  if (totalPages <= 1) {
    return <p className="px-4 py-3 text-xs text-muted">{formatNumber(total)} نتيجة</p>;
  }
  return (
    <nav aria-label="التنقل بين الصفحات" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <p className="text-xs text-muted">
        صفحة {formatNumber(page)} من {formatNumber(totalPages)} · {formatNumber(total)} نتيجة
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={cn(pageButton, 'text-ink hover:bg-surface-2')}
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label="الصفحة السابقة"
        >
          {/* In RTL the previous page is on the right, so the arrow points right. */}
          <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
        </button>
        {pageWindow(page, totalPages).map((p) =>
          typeof p === 'number' ? (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              disabled={disabled}
              aria-current={p === page ? 'page' : undefined}
              aria-label={`الصفحة ${p}`}
              className={cn(pageButton, p === page ? 'bg-primary text-primary-fg' : 'text-ink hover:bg-surface-2')}
            >
              {formatNumber(p)}
            </button>
          ) : (
            <span key={p} aria-hidden="true" className="px-1 text-muted">
              …
            </span>
          ),
        )}
        <button
          type="button"
          className={cn(pageButton, 'text-ink hover:bg-surface-2')}
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
          aria-label="الصفحة التالية"
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
