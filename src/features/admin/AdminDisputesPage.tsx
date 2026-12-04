import { useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminApi } from '@/api/admin';
import { qk } from '@/api/queryKeys';
import type { DisputeStatus } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { DisputeStatusBadge, OfferTypeBadge } from '@/components/StatusBadge';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { StatusFilter } from '@/components/ui/ListFilters';
import { PaginatedTable } from '@/components/ui/PaginatedTable';
import { formatDate, formatHours } from '@/lib/format';
import { DISPUTE_DECISION_LABEL, DISPUTE_STATUS_LABEL } from '@/lib/labels';

export function AdminDisputesPage() {
  const [status, setStatus] = useState<DisputeStatus | ''>('');
  const [page, setPage] = useState(1);
  const params = { page, limit: 10, ...(status ? { status } : {}) };
  const query = useQuery({
    queryKey: qk.adminDisputes(params),
    queryFn: () => adminApi.listDisputes(params),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="الاعتراضات" description="الأقدم أولاً. القرار نهائي ولا استئناف عليه." />
      <div className="mb-5">
        <StatusFilter
          value={status}
          options={DISPUTE_STATUS_LABEL}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
      </div>
      <PaginatedTable
        query={query}
        rowKey={(d) => d.id}
        onPageChange={setPage}
        caption="طابور الاعتراضات"
        emptyTitle="لا اعتراضات"
        emptyDescription="لا شيء ينتظر قرارك بهذا الفلتر."
        columns={[
          {
            key: 'id',
            header: 'الاتفاقية',
            cell: (d) => (
              <span className="inline-flex flex-wrap items-center gap-2 font-semibold">
                رقم {d.agreementId}
                {d.agreement && <OfferTypeBadge type={d.agreement.type} />}
              </span>
            ),
          },
          {
            key: 'parties',
            header: 'الطرفان',
            hideOnMobile: true,
            cell: (d) => (d.agreement ? `${d.agreement.student.name} ← ${d.agreement.provider.name}` : '-'),
          },
          { key: 'hours', header: 'الساعات', hideOnMobile: true, cell: (d) => (d.agreement ? formatHours(d.agreement.hours) : '-') },
          {
            key: 'status',
            header: 'الحالة',
            cell: (d) => (
              <div className="flex flex-wrap items-center gap-1.5">
                <DisputeStatusBadge status={d.status} />
                {d.status !== 'RESOLVED' && d.readyForDecision && <Badge tone="brand">جاهز للقرار</Badge>}
                {d.decision && <span className="text-xs text-muted">{DISPUTE_DECISION_LABEL[d.decision]}</span>}
              </div>
            ),
          },
          { key: 'deadline', header: 'مهلة الرد', hideOnMobile: true, cell: (d) => formatDate(d.replyDeadline) },
          { key: 'created', header: 'فُتح في', hideOnMobile: true, cell: (d) => formatDate(d.createdAt) },
          {
            key: 'actions',
            header: '',
            className: 'text-end',
            cell: (d) => (
              <Link to={`/admin/disputes/${d.id}`} className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                {d.status === 'RESOLVED' ? 'عرض' : 'مراجعة'}
              </Link>
            ),
          },
        ]}
      />
    </>
  );
}
