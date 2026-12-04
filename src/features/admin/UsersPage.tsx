import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, UserCheck, UserX } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { qk } from '@/api/queryKeys';
import type { AdminUser, Role } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Input, Select } from '@/components/ui/Input';
import { PaginatedTable } from '@/components/ui/PaginatedTable';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatNumber } from '@/lib/format';
import { ROLE_LABEL } from '@/lib/labels';
import { useDebouncedValue } from '@/lib/useDebouncedValue';

export function UsersPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [searchText, setSearchText] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const [active, setActive] = useState<'' | 'true' | 'false'>('');
  const [page, setPage] = useState(1);
  const [toDisable, setToDisable] = useState<AdminUser | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const search = useDebouncedValue(searchText.trim());

  const params = {
    page,
    limit: 10,
    ...(search ? { search } : {}),
    ...(role ? { role } : {}),
    ...(active ? { isActive: active === 'true' } : {}),
  };
  const query = useQuery({
    queryKey: qk.adminUsers(params),
    queryFn: () => adminApi.listUsers(params),
    placeholderData: keepPreviousData,
  });

  const toggle = useMutation({
    mutationFn: (u: AdminUser) => (u.isActive ? adminApi.disableUser(u.id) : adminApi.enableUser(u.id)),
    onMutate: (u) => setBusyId(u.id),
    onSuccess: async (_res, u) => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success(u.isActive ? 'تم تعطيل الحساب' : 'تم تفعيل الحساب');
    },
    // A user with active agreements or open disputes cannot be disabled: the server says so and we show it as is.
    onError: (err) => toast.error(err),
    onSettled: () => {
      setBusyId(null);
      setToDisable(null);
    },
  });

  const reset = () => setPage(1);

  return (
    <>
      <PageHeader title="المستخدمون" description="تعطيل الحساب بدل حذفه، حتى لا تضيع الاتفاقيات والتقييمات المرتبطة به." />

      <div className="mb-5 grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
        <Input
          label="بحث"
          type="search"
          placeholder="الاسم أو البريد أو الهاتف"
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            reset();
          }}
        />
        <Select
          label="الدور"
          value={role}
          onChange={(e) => {
            setRole(e.target.value as Role | '');
            reset();
          }}
        >
          <option value="">الكل</option>
          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </Select>
        <Select
          label="الحالة"
          value={active}
          onChange={(e) => {
            setActive(e.target.value as '' | 'true' | 'false');
            reset();
          }}
        >
          <option value="">الكل</option>
          <option value="true">نشط</option>
          <option value="false">معطّل</option>
        </Select>
      </div>

      <PaginatedTable
        query={query}
        rowKey={(u) => u.id}
        onPageChange={setPage}
        caption="المستخدمون"
        emptyTitle="لا نتائج"
        emptyDescription="جرّب تغيير البحث أو الفلاتر."
        columns={[
          {
            key: 'name',
            header: 'المستخدم',
            cell: (u) => (
              <div>
                <p className="font-semibold text-ink-strong">{u.name}</p>
                <p dir="ltr" className="text-start text-xs text-muted">
                  {u.email}
                </p>
              </div>
            ),
          },
          { key: 'phone', header: 'الهاتف', hideOnMobile: true, cell: (u) => <span dir="ltr">{u.phone}</span> },
          { key: 'role', header: 'الدور', cell: (u) => <Badge tone={u.role === 'ADMIN' ? 'brand' : 'neutral'}>{ROLE_LABEL[u.role]}</Badge> },
          {
            key: 'hours',
            header: 'الساعات',
            hideOnMobile: true,
            cell: (u) => (
              <span className="tabular-nums">
                {formatNumber(u.hoursBalance)} <span className="text-xs text-muted">({formatNumber(u.hoursReserved)} محجوزة)</span>
              </span>
            ),
          },
          {
            key: 'premium',
            header: 'العضوية',
            hideOnMobile: true,
            cell: (u) =>
              u.untilPremium && new Date(u.untilPremium).getTime() > Date.now() ? (
                <span className="text-xs text-ink">حتى {formatDate(u.untilPremium)}</span>
              ) : (
                <span className="text-muted">-</span>
              ),
          },
          { key: 'status', header: 'الحالة', cell: (u) => <Badge tone={u.isActive ? 'success' : 'danger'}>{u.isActive ? 'نشط' : 'معطّل'}</Badge> },
          {
            key: 'actions',
            header: '',
            className: 'text-end',
            cell: (u) =>
              u.isActive ? (
                <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-soft" onClick={() => setToDisable(u)} disabled={busyId === u.id}>
                  <UserX className="h-4 w-4" aria-hidden="true" />
                  تعطيل
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={() => toggle.mutate(u)} loading={busyId === u.id}>
                  {busyId !== u.id && <UserCheck className="h-4 w-4" aria-hidden="true" />}
                  تفعيل
                </Button>
              ),
          },
        ]}
      />
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        لا يمكن تعطيل مستخدم لديه اتفاقيات نشطة أو اعتراضات مفتوحة، وتظهر رسالة الخادم عند المحاولة.
      </p>

      <ConfirmDialog
        open={toDisable !== null}
        title="تعطيل الحساب؟"
        description={toDisable ? `لن يستطيع ${toDisable.name} تسجيل الدخول حتى تعيد تفعيله.` : undefined}
        confirmLabel="تعطيل"
        loading={toggle.isPending}
        onConfirm={() => toDisable && toggle.mutate(toDisable)}
        onCancel={() => setToDisable(null)}
      />
    </>
  );
}
