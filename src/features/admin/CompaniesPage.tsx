import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { qk } from '@/api/queryKeys';
import type { AdminCompany, CompanyStatus } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PaginatedTable } from '@/components/ui/PaginatedTable';
import { Tabs } from '@/components/ui/Tabs';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatNumber } from '@/lib/format';

type Filter = CompanyStatus | 'ALL';

const STATUS_LABEL: Record<CompanyStatus, string> = { PENDING: 'بانتظار المراجعة', APPROVED: 'معتمدة', REJECTED: 'مرفوضة' };
const STATUS_TONE: Record<CompanyStatus, BadgeTone> = { PENDING: 'warning', APPROVED: 'success', REJECTED: 'danger' };

export function CompaniesPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>('PENDING');
  const [page, setPage] = useState(1);
  const [decision, setDecision] = useState<{ company: AdminCompany; kind: 'approve' | 'reject' } | null>(null);

  const params = { page, limit: 10, ...(filter !== 'ALL' ? { status: filter } : {}) };
  const query = useQuery({
    queryKey: qk.adminCompanies(params),
    queryFn: () => adminApi.listCompanies(params),
    placeholderData: keepPreviousData,
  });

  const decide = useMutation({
    mutationFn: ({ company, kind }: { company: AdminCompany; kind: 'approve' | 'reject' }) =>
      kind === 'approve' ? adminApi.approveCompany(company.id) : adminApi.rejectCompany(company.id),
    onSuccess: async (_r, { kind }) => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'companies'] });
      toast.success(kind === 'approve' ? 'تم اعتماد الشركة' : 'تم رفض الشركة');
    },
    onError: (err) => toast.error(err),
    onSettled: () => setDecision(null),
  });

  return (
    <>
      <PageHeader title="الشركات" description="راجع طلبات التسجيل. الشركة المعتمدة تدفع ثمن الباقة ثم تضيف موظفيها." />
      <Tabs
        label="حالة الشركات"
        value={filter}
        onChange={(v) => {
          setFilter(v);
          setPage(1);
        }}
        items={[
          { value: 'PENDING', label: 'بانتظار المراجعة' },
          { value: 'APPROVED', label: 'معتمدة' },
          { value: 'REJECTED', label: 'مرفوضة' },
          { value: 'ALL', label: 'الكل' },
        ]}
        className="mb-5 max-w-xl"
      />
      <PaginatedTable
        query={query}
        rowKey={(c) => c.id}
        onPageChange={setPage}
        caption="الشركات"
        emptyTitle={filter === 'PENDING' ? 'لا طلبات بانتظار المراجعة' : 'لا شركات'}
        columns={[
          {
            key: 'name',
            header: 'الشركة',
            cell: (c) => (
              <div>
                <p className="font-semibold text-ink-strong">{c.name}</p>
                <p className="text-xs text-muted">
                  {c.owner.name} ·{' '}
                  <span dir="ltr">{c.owner.email}</span>
                </p>
              </div>
            ),
          },
          { key: 'phone', header: 'الهاتف', hideOnMobile: true, cell: (c) => <span dir="ltr">{c.owner.phone}</span> },
          { key: 'status', header: 'الحالة', cell: (c) => <Badge tone={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</Badge> },
          { key: 'employees', header: 'الموظفون', hideOnMobile: true, cell: (c) => formatNumber(c._count.employees) },
          {
            key: 'package',
            header: 'الباقة حتى',
            hideOnMobile: true,
            cell: (c) => (c.packageExpiresAt ? formatDate(c.packageExpiresAt) : <span className="text-muted">-</span>),
          },
          { key: 'date', header: 'سُجّلت في', hideOnMobile: true, cell: (c) => formatDate(c.createdAt) },
          {
            key: 'actions',
            header: '',
            className: 'text-end',
            cell: (c) =>
              c.status === 'PENDING' ? (
                <div className="flex justify-end gap-1">
                  <Button size="sm" onClick={() => setDecision({ company: c, kind: 'approve' })}>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    اعتماد
                  </Button>
                  <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-soft" onClick={() => setDecision({ company: c, kind: 'reject' })}>
                    <X className="h-4 w-4" aria-hidden="true" />
                    رفض
                  </Button>
                </div>
              ) : null,
          },
        ]}
      />

      <ConfirmDialog
        open={decision !== null}
        title={decision?.kind === 'approve' ? 'اعتماد الشركة؟' : 'رفض الشركة؟'}
        description={
          decision
            ? decision.kind === 'approve'
              ? `ستتمكن «${decision.company.name}» من تسجيل الدخول ودفع الباقة.`
              : `لن تتمكن «${decision.company.name}» من تسجيل الدخول.`
            : undefined
        }
        confirmLabel={decision?.kind === 'approve' ? 'اعتماد' : 'رفض'}
        tone={decision?.kind === 'approve' ? 'primary' : 'danger'}
        loading={decide.isPending}
        onConfirm={() => decision && decide.mutate(decision)}
        onCancel={() => setDecision(null)}
      />
    </>
  );
}
