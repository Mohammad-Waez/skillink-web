import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarClock, Clock, Hourglass, PackageCheck, Users, XCircle } from 'lucide-react';
import { companyApi } from '@/api/company';
import { qk } from '@/api/queryKeys';
import type { MyCompany } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { SimulationNotice } from '@/components/ui/SimulationNotice';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatCard } from '@/components/ui/StatCard';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatHours, formatMoney, formatNumber } from '@/lib/format';
import { useMyCompany } from './useCompany';

function PendingApproval({ company }: { company: MyCompany }) {
  const rejected = company.status === 'REJECTED';
  return (
    <Card className="mx-auto max-w-xl text-center">
      <span
        className={
          rejected
            ? 'mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-danger-soft text-danger'
            : 'mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-warning-soft text-warning'
        }
      >
        {rejected ? <XCircle className="h-8 w-8" aria-hidden="true" /> : <Hourglass className="h-8 w-8" aria-hidden="true" />}
      </span>
      <h1 className="mt-5 text-2xl font-bold">{rejected ? 'رُفض طلب تسجيل شركتك' : 'طلبك بانتظار موافقة المدير'}</h1>
      <p className="mt-3 text-muted">
        {rejected
          ? `رفض مدير المنصة طلب تسجيل «${company.name}». للاستفسار تواصل مع إدارة المنصة.`
          : `يراجع مدير المنصة طلب تسجيل «${company.name}». بعد الموافقة يمكنك دفع ثمن الباقة وإضافة موظفيك. تُحدَّث هذه الصفحة عند إعادة تحميلها.`}
      </p>
    </Card>
  );
}

export function CompanyOverviewPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const query = useMyCompany();

  const pay = useMutation({
    mutationFn: companyApi.payPackage,
    onSuccess: async (res) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: qk.company }),
        queryClient.invalidateQueries({ queryKey: ['payments'] }),
      ]);
      toast.success(
        res.employeesGranted > 0
          ? `تم دفع الباقة حتى ${formatDate(res.packageExpiresAt)}، ومُنح ${formatNumber(res.employeesGranted)} موظف ساعاتهم الشهرية.`
          : `تم دفع الباقة. تنتهي في ${formatDate(res.packageExpiresAt)}.`,
      );
    },
    onError: (err) => toast.error(err),
  });

  if (query.isError) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} />;
  }
  const c = query.data;
  if (!c) {
    return (
      <>
        <PageHeader title="نظرة عامة" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </>
    );
  }
  if (c.status !== 'APPROVED') return <PendingApproval company={c} />;

  const active = c.package.active;
  const expired = !active && c.package.expiresAt !== null;

  return (
    <>
      <PageHeader title={c.name} description="حالة باقتك وموظفيك." actions={<Badge tone="success">معتمدة</Badge>} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="الباقة"
          value={active ? 'فعّالة' : 'غير فعّالة'}
          hint={c.package.expiresAt ? `${active ? 'تنتهي' : 'انتهت'} في ${formatDate(c.package.expiresAt)}` : 'لم تُدفع بعد'}
          icon={PackageCheck}
          tone={active ? 'success' : 'danger'}
        />
        <StatCard label="الموظفون" value={`${formatNumber(c.employeesCount)} / ${formatNumber(c.maxEmployees)}`} hint="الحد الأقصى تحدده الإدارة" icon={Users} />
        <StatCard label="ساعات شهرية لكل موظف" value={formatNumber(c.monthlyHoursPerEmployee)} hint={formatHours(c.monthlyHoursPerEmployee)} icon={Clock} tone="gold" />
        <StatCard label="مدة الباقة" value="30 يوماً" hint={`السعر: ${formatMoney(c.package.price)}`} icon={CalendarClock} tone="neutral" />
      </div>

      <Card className="mb-6">
        <CardHeader
          title={active ? 'تجديد الباقة' : expired ? 'جدّد الباقة' : 'ادفع ثمن الباقة'}
          description="طوال مدة الباقة يحصل موظفوك على مزايا العضوية المميزة وساعاتهم الشهرية. أول دفع أو تجديد باقة منتهية يمنح الموظفين ساعاتهم."
        />
        <SimulationNotice className="mb-4" />
        <Button onClick={() => pay.mutate()} loading={pay.isPending}>
          {active ? 'تجديد الباقة (محاكاة)' : 'دفع الباقة (محاكاة)'}
        </Button>
      </Card>

      {!active && (
        <Alert tone="warning" className="mb-6">
          الباقة غير فعّالة، فلا يستطيع موظفوك الاستفادة من مزايا العضوية، ولا يمكن إضافة موظفين جدد قبل دفعها.
        </Alert>
      )}

      <Link to="/company/employees" className={buttonStyles({ variant: 'outline' })}>
        إدارة الموظفين
      </Link>
    </>
  );
}
