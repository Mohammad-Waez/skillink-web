import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UserMinus, UserPlus, Users } from 'lucide-react';
import { companyApi } from '@/api/company';
import { errorMessages } from '@/api/errors';
import { qk } from '@/api/queryKeys';
import { PageHeader } from '@/components/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Table } from '@/components/ui/Table';
import { useToast } from '@/components/ui/Toast';
import { formatHours, formatNumber } from '@/lib/format';
import { addEmployeeSchema, type AddEmployeeValues } from '@/lib/validation';
import { useMyCompany } from './useCompany';

type Employee = { id: number; name: string; email: string; isActive: boolean };

function AddEmployeeForm({ full, onAdded }: { full: boolean; onAdded: () => Promise<void> }) {
  const toast = useToast();
  const [serverMessages, setServerMessages] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddEmployeeValues>({ resolver: zodResolver(addEmployeeSchema), defaultValues: { email: '' } });

  const add = useMutation({
    mutationFn: (v: AddEmployeeValues) => companyApi.addEmployee(v.email.trim()),
    onSuccess: async (res) => {
      await onAdded();
      reset();
      setServerMessages([]);
      toast.success(`أُضيف ${res.name}${res.hoursGranted > 0 ? ` ومُنح ${formatHours(res.hoursGranted)}` : ''}`);
    },
    // The server explains why: not registered, linked to another company, limit reached, or package inactive.
    onError: (err) => setServerMessages(errorMessages(err)),
  });

  return (
    <Card className="mb-6">
      <CardHeader title="إضافة موظف" description="يجب أن يكون الموظف مسجلاً في المنصة بهذا البريد، وغير مرتبط بشركة أخرى، وأن تكون باقتك فعّالة." />
      <form noValidate onSubmit={handleSubmit((v) => add.mutate(v))} className="space-y-4">
        {serverMessages.length > 0 && <Alert tone="danger" messages={serverMessages} />}
        {full && <Alert tone="warning">وصلت إلى الحد الأقصى لعدد الموظفين. أزل موظفاً لتتمكن من إضافة غيره.</Alert>}
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-[16rem] flex-1">
            <Input
              label="البريد الإلكتروني للموظف"
              type="email"
              ltr
              inputMode="email"
              placeholder="employee@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
          </div>
          <Button type="submit" className="mt-[1.65rem]" loading={add.isPending}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            إضافة
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function EmployeesPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const query = useMyCompany();
  const [toRemove, setToRemove] = useState<Employee | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: qk.company });

  const remove = useMutation({
    mutationFn: (id: number) => companyApi.removeEmployee(id),
    onSuccess: async () => {
      await refresh();
      toast.success('تمت إزالة الموظف من الشركة');
      setToRemove(null);
    },
    onError: (err) => {
      toast.error(err);
      setToRemove(null);
    },
  });

  if (query.isError) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} />;
  }
  const c = query.data;
  if (!c) {
    return (
      <>
        <PageHeader title="الموظفون" />
        <Skeleton className="mb-4 h-40" />
        <Skeleton className="h-48" />
      </>
    );
  }
  if (c.status !== 'APPROVED') {
    return (
      <Alert tone="warning" title="الحساب غير معتمد بعد">
        <p>تُدار الموظفون بعد أن يوافق مدير المنصة على الشركة.</p>
        <Link to="/company" className={buttonStyles({ variant: 'outline', size: 'sm', className: 'mt-3' })}>
          العودة إلى النظرة العامة
        </Link>
      </Alert>
    );
  }

  return (
    <>
      <PageHeader
        title="الموظفون"
        description={`${formatNumber(c.employeesCount)} من ${formatNumber(c.maxEmployees)} موظفين.`}
        actions={<Badge tone={c.package.active ? 'success' : 'danger'}>{c.package.active ? 'الباقة فعّالة' : 'الباقة غير فعّالة'}</Badge>}
      />

      <AddEmployeeForm full={c.employeesCount >= c.maxEmployees} onAdded={refresh} />

      <Card padded={false}>
        {c.employees.length === 0 ? (
          <EmptyState icon={Users} title="لا موظفين بعد" description="أضف موظفيك بالبريد الإلكتروني ليحصلوا على مزايا العضوية وساعاتهم الشهرية." />
        ) : (
          <Table
            caption="موظفو الشركة"
            rows={c.employees}
            rowKey={(e) => e.id}
            columns={[
              { key: 'name', header: 'الاسم', cell: (e) => <span className="font-semibold text-ink-strong">{e.name}</span> },
              { key: 'email', header: 'البريد', hideOnMobile: true, cell: (e) => <span dir="ltr">{e.email}</span> },
              {
                key: 'status',
                header: 'الحساب',
                cell: (e) => <Badge tone={e.isActive ? 'success' : 'neutral'}>{e.isActive ? 'نشط' : 'معطّل'}</Badge>,
              },
              {
                key: 'actions',
                header: '',
                className: 'text-end',
                cell: (e) => (
                  <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-soft" onClick={() => setToRemove(e)}>
                    <UserMinus className="h-4 w-4" aria-hidden="true" />
                    إزالة
                  </Button>
                ),
              },
            ]}
          />
        )}
      </Card>

      <ConfirmDialog
        open={toRemove !== null}
        title="إزالة الموظف؟"
        description={toRemove ? `سيُفك ارتباط ${toRemove.name} بالشركة دون حذف حسابه.` : undefined}
        confirmLabel="إزالة"
        loading={remove.isPending}
        onConfirm={() => toRemove && remove.mutate(toRemove.id)}
        onCancel={() => setToRemove(null)}
      >
        <p className="text-sm text-ink">يحتفظ الموظف بالساعات التي كسبها أو استلمها، وتنتهي مزاياه المميزة (شارة التوثيق وأفضلية المطابقة).</p>
      </ConfirmDialog>
    </>
  );
}
