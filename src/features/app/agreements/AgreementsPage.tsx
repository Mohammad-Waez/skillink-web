import { Link, useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Handshake } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { Agreement, AgreementStatus } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { AgreementStatusBadge, OfferTypeBadge } from '@/components/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Avatar } from '@/components/ui/Avatar';
import { buttonStyles } from '@/components/ui/Button';
import { StatusFilter } from '@/components/ui/ListFilters';
import { PagedList } from '@/components/ui/PagedList';
import { cn } from '@/lib/cn';
import { formatDate, formatDateTime, formatHours } from '@/lib/format';
import { AGREEMENT_DATE_LABEL, AGREEMENT_STATUS_LABEL, SESSION_TYPE_LABEL } from '@/lib/labels';
import { isOverdue } from '../workflow';

function AgreementCard({ agreement, userId }: { agreement: Agreement; userId: number }) {
  const iAmProvider = agreement.providerId === userId;
  const other = iAmProvider ? agreement.student : agreement.provider;
  const late = agreement.status === 'ACTIVE' && isOverdue(agreement);
  return (
    <Link
      to={`/app/agreements/${agreement.id}`}
      className={cn(
        'block rounded-xl border bg-surface p-4 shadow-card transition-colors hover:bg-surface-2/60 sm:p-5',
        late ? 'border-danger/40' : 'border-line',
      )}
    >
      <div className="flex items-start gap-4">
        <Avatar name={other.name} src={other.avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">{other.name}</h3>
            <AgreementStatusBadge status={agreement.status} />
            <OfferTypeBadge type={agreement.type} />
            <span className="text-sm text-muted">{iAmProvider ? 'أنت المقدّم' : 'أنت الطالب'}</span>
            <span className="text-sm text-muted">{agreement.request.skill.category.name}</span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-ink">{agreement.request.description}</p>
          <p className="mt-2 text-sm text-muted">
            {formatHours(agreement.hours)} · {SESSION_TYPE_LABEL[agreement.sessionType]} · {AGREEMENT_DATE_LABEL[agreement.type]}:{' '}
            {agreement.type === 'LESSON' ? formatDateTime(agreement.deliveryDate) : formatDate(agreement.deliveryDate)}
            {late && <span className="ms-2 font-semibold text-danger">متأخر</span>}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function AgreementsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const statusParam = params.get('status');
  const status = statusParam && statusParam in AGREEMENT_STATUS_LABEL ? (statusParam as AgreementStatus) : '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  // These come from the pending-action cards and narrow the current page on the client.
  const onlyProvider = params.get('role') === 'provider';
  const onlyOverdue = params.get('overdue') === '1';
  const toRate = params.get('toRate') === '1';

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
    queryKey: qk.agreementsList(listParams),
    queryFn: () => clientApi.listAgreements(listParams),
    placeholderData: keepPreviousData,
  });

  const filter = (a: Agreement) =>
    (!onlyProvider || a.providerId === user?.id) && (!onlyOverdue || (a.status === 'ACTIVE' && isOverdue(a)));

  return (
    <>
      <PageHeader title="الاتفاقيات" description="كل اتفاقية فيها خدمة وساعات محجوزة وموعد تسليم." />
      {(onlyProvider || onlyOverdue || toRate) && (
        <Alert tone="info" className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>
              {toRate
                ? 'هذه اتفاقياتك المكتملة. افتح اتفاقية لم تقيّمها لتقيّم الطرف الآخر.'
                : onlyOverdue
                  ? 'تعرض الصفحة الحالية الاتفاقيات المتأخرة فقط.'
                  : 'تعرض الصفحة الحالية الاتفاقيات التي أنت مقدّمها فقط.'}
            </span>
            <Link to="/app/agreements" className="font-semibold underline">
              إزالة التصفية
            </Link>
          </div>
        </Alert>
      )}
      <div className="mb-5">
        <StatusFilter value={status} options={AGREEMENT_STATUS_LABEL} onChange={(v) => update({ status: v, page: null })} />
      </div>
      <PagedList
        query={query}
        itemKey={(a) => a.id}
        renderItem={(a) => (user ? <AgreementCard agreement={a} userId={user.id} /> : null)}
        filter={filter}
        onPageChange={(p) => update({ page: p === 1 ? null : String(p) })}
        emptyIcon={Handshake}
        emptyTitle="لا اتفاقيات هنا"
        emptyDescription="تُنشأ الاتفاقية حين يقبل الطالب عرض المقدّم."
        emptyAction={
          <Link to="/app/requests" className={buttonStyles({ variant: 'outline' })}>
            الذهاب إلى الطلبات
          </Link>
        }
      />
    </>
  );
}
