import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Inbox } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { RequestStatus, SkillRequest } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { OfferTypeBadge, RequestStatusBadge } from '@/components/StatusBadge';
import { Avatar } from '@/components/ui/Avatar';
import { buttonStyles } from '@/components/ui/Button';
import { PagedList } from '@/components/ui/PagedList';
import { StatusFilter } from '@/components/ui/ListFilters';
import { Tabs } from '@/components/ui/Tabs';
import { formatDate, formatHours } from '@/lib/format';
import { REQUEST_STATUS_LABEL, SESSION_TYPE_LABEL } from '@/lib/labels';
import { cn } from '@/lib/cn';
import { usePending } from '../pending/PendingProvider';
import { offerWhen } from './offerText';

type Box = 'received' | 'sent';

function RequestCard({ request, box }: { request: SkillRequest; box: Box }) {
  const other = box === 'received' ? request.student : request.provider;
  const needsAction = (box === 'received' && request.status === 'PENDING') || (box === 'sent' && request.status === 'OFFERED');
  return (
    <Link
      to={`/app/requests/${request.id}`}
      className={cn(
        'block rounded-xl border bg-surface p-4 shadow-card transition-colors hover:bg-surface-2/60 sm:p-5',
        needsAction ? 'border-danger/40' : 'border-line',
      )}
    >
      <div className="flex items-start gap-4">
        <Avatar name={other.name} src={other.avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">{other.name}</h3>
            <RequestStatusBadge status={request.status} />
            {request.offerType && <OfferTypeBadge type={request.offerType} />}
            <span className="text-sm text-muted">{request.skill.category.name}</span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-ink">{request.description}</p>
          {request.status === 'OFFERED' && request.offerHours !== null && (
            <p className="mt-2 text-sm font-semibold text-primary">
              العرض: {formatHours(request.offerHours)} · {offerWhen(request)}
              {request.offerSessionType && ` · ${SESSION_TYPE_LABEL[request.offerSessionType]}`}
            </p>
          )}
          <p className="mt-2 text-xs text-muted">أُرسل في {formatDate(request.createdAt)}</p>
        </div>
      </div>
    </Link>
  );
}

export function RequestsPage() {
  const { user } = useAuth();
  const pending = usePending().data;
  const [params, setParams] = useSearchParams();
  const box: Box = params.get('tab') === 'sent' ? 'sent' : 'received';
  const statusParam = params.get('status');
  const status = statusParam && statusParam in REQUEST_STATUS_LABEL ? (statusParam as RequestStatus) : '';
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
    queryKey: qk.requestsList(box, listParams),
    queryFn: () => (box === 'received' ? clientApi.listReceivedRequests(listParams) : clientApi.listSentRequests(listParams)),
    placeholderData: keepPreviousData,
    enabled: !!user,
  });

  return (
    <>
      <PageHeader title="الطلبات" description="ما طلبته من الآخرين، وما طلبه الآخرون منك." />
      <Tabs
        label="صندوق الطلبات"
        value={box}
        onChange={(v) => update({ tab: v, page: null })}
        items={[
          { value: 'received', label: 'الواردة', count: pending?.receivedRequests.count },
          { value: 'sent', label: 'المرسلة', count: pending?.offersToDecide.count },
        ]}
        className="mb-4 max-w-md"
      />
      <div className="mb-5">
        <StatusFilter value={status} options={REQUEST_STATUS_LABEL} onChange={(v) => update({ status: v, page: null })} />
      </div>
      <PagedList
        query={query}
        itemKey={(r) => r.id}
        renderItem={(r) => <RequestCard request={r} box={box} />}
        onPageChange={(p) => update({ page: p === 1 ? null : String(p) })}
        emptyIcon={Inbox}
        emptyTitle={box === 'received' ? 'لا طلبات واردة' : 'لم ترسل طلبات بعد'}
        emptyDescription={
          box === 'received'
            ? 'حين يطلب أحدهم خدمتك سيظهر طلبه هنا.'
            : 'افتح ملف عضو من صفحة المطابقة واطلب إحدى خدماته.'
        }
        emptyAction={
          box === 'sent' ? (
            <Link to="/app/matching" className={buttonStyles()}>
              ابحث عن مقدّم خدمة
            </Link>
          ) : undefined
        }
      />
    </>
  );
}
