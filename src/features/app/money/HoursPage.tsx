import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Clock, Lock, Wallet } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { HourTransaction } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { buttonStyles } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { PaginatedTable } from '@/components/ui/PaginatedTable';
import { StatCard } from '@/components/ui/StatCard';
import { cn } from '@/lib/cn';
import { formatDateTime, formatNumber } from '@/lib/format';
import { TRANSACTION_TYPE_LABEL } from '@/lib/labels';
import { useHoursSummary } from '../queries';

/** RESERVE takes hours out of the available balance, so it shows as a minus even when the API sends it positive. */
function signedAmount(tx: HourTransaction): number {
  if (tx.amount < 0) return tx.amount;
  return tx.type === 'RESERVE' ? -tx.amount : tx.amount;
}

export function HoursPage() {
  const summary = useHoursSummary();
  const [page, setPage] = useState(1);
  const transactions = useQuery({
    queryKey: qk.hourTransactions(page),
    queryFn: () => clientApi.listHourTransactions({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });
  const d = summary.data;

  return (
    <>
      <PageHeader
        title="ساعاتي"
        description="الساعات عملة داخلية لا تُصرف مالاً. المتاح = الكلي − المحجوز."
        actions={
          <Link to="/app/payments" className={buttonStyles({ variant: 'accent' })}>
            شراء ساعات
          </Link>
        }
      />

      {summary.isError ? (
        <div className="mb-6 rounded-xl border border-line bg-surface">
          <ErrorState error={summary.error} onRetry={() => void summary.refetch()} retrying={summary.isFetching} />
        </div>
      ) : (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <StatCard label="الرصيد الكلي" value={d ? formatNumber(d.total) : ''} icon={Wallet} loading={!d} />
          <StatCard label="المحجوز" value={d ? formatNumber(d.reserved) : ''} hint="مجمّد في اتفاقيات قائمة" icon={Lock} tone="gold" loading={!d} />
          <StatCard label="المتاح" value={d ? formatNumber(d.available) : ''} hint="ما يمكنك إنفاقه الآن" icon={Clock} tone="success" loading={!d} />
        </div>
      )}

      <h2 className="mb-3 text-lg font-bold">سجل الحركات</h2>
      <PaginatedTable
        query={transactions}
        rowKey={(t) => t.id}
        onPageChange={setPage}
        caption="حركات الساعات"
        emptyTitle="لا حركات بعد"
        emptyDescription="تظهر هنا الهدية الترحيبية وكل حجز وتحويل واسترداد."
        columns={[
          { key: 'date', header: 'التاريخ', cell: (t) => formatDateTime(t.createdAt) },
          { key: 'type', header: 'النوع', cell: (t) => <span className="font-semibold">{TRANSACTION_TYPE_LABEL[t.type]}</span> },
          {
            key: 'amount',
            header: 'الساعات',
            cell: (t) => {
              const v = signedAmount(t);
              return (
                <span dir="ltr" className={cn('inline-block font-bold tabular-nums', v < 0 ? 'text-danger' : 'text-success')}>
                  {v > 0 ? '+' : v < 0 ? '−' : ''}
                  {formatNumber(Math.abs(v))}
                </span>
              );
            },
          },
          {
            key: 'agreement',
            header: 'الاتفاقية',
            hideOnMobile: true,
            cell: (t) =>
              t.agreementId ? (
                <Link to={`/app/agreements/${t.agreementId}`} className="font-semibold text-primary hover:underline">
                  رقم {t.agreementId}
                </Link>
              ) : (
                <span className="text-muted">-</span>
              ),
          },
        ]}
      />
    </>
  );
}
