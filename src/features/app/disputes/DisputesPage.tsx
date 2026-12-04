import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Gavel } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { Dispute, DisputeStatus } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { DisputeStatusBadge } from '@/components/StatusBadge';
import { StatusFilter } from '@/components/ui/ListFilters';
import { PagedList } from '@/components/ui/PagedList';
import { formatDate, formatHours } from '@/lib/format';
import { DISPUTE_DECISION_LABEL, DISPUTE_STATUS_LABEL } from '@/lib/labels';

export function DisputesPage() {
  const [params, setParams] = useSearchParams();
  const statusParam = params.get('status');
  const status = statusParam && statusParam in DISPUTE_STATUS_LABEL ? (statusParam as DisputeStatus) : '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const update = (next: Record<string, string | null>) => {
    const copy = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) {
      if (v) copy.set(k, v);
      else copy.delete(k);
    }
    setParams(copy, { replace: true });
  };

  const listParams = { page, limit: 10, ...(status ? { status } : {}) };
  const query = useQuery({
    queryKey: qk.disputesList(listParams),
    queryFn: () => clientApi.listMyDisputes(listParams),
    placeholderData: keepPreviousData,
  });

  const renderItem = (d: Dispute) => (
    <Link to={`/app/disputes/${d.id}`} className="block rounded-xl border border-line bg-surface p-4 shadow-card transition-colors hover:bg-surface-2/60 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-bold">اعتراض على اتفاقية رقم {d.agreementId}</h3>
        <DisputeStatusBadge status={d.status} />
        {d.decision && <span className="text-sm font-semibold text-primary">{DISPUTE_DECISION_LABEL[d.decision]}</span>}
      </div>
      <p className="mt-1.5 line-clamp-2 text-ink">{d.reason}</p>
      <p className="mt-2 text-sm text-muted">
        {d.agreement && `${formatHours(d.agreement.hours)} · `}فُتح في {formatDate(d.createdAt)}
        {d.status === 'AWAITING_PROVIDER' && ` · مهلة الرد حتى ${formatDate(d.replyDeadline)}`}
      </p>
    </Link>
  );

  return (
    <>
      <PageHeader title="الاعتراضات" description="الاعتراضات التي فتحتها أو وصلتك. يحسمها مدير المنصة بقرار نهائي." />
      <div className="mb-5">
        <StatusFilter value={status} options={DISPUTE_STATUS_LABEL} onChange={(v) => update({ status: v, page: null })} />
      </div>
      <PagedList
        query={query}
        itemKey={(d) => d.id}
        renderItem={renderItem}
        onPageChange={(p) => update({ page: p === 1 ? null : String(p) })}
        emptyIcon={Gavel}
        emptyTitle="لا اعتراضات"
        emptyDescription="يمكنك الاعتراض على تسليم من صفحة الاتفاقية بدل تأكيد الاستلام."
      />
    </>
  );
}
