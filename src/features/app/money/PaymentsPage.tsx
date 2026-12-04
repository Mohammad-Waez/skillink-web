import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Clock } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import { useAuth } from '@/auth/AuthContext';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { StatusFilter } from '@/components/ui/ListFilters';
import { PaginatedTable } from '@/components/ui/PaginatedTable';
import { SimulationNotice } from '@/components/ui/SimulationNotice';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatHours, formatMoney, formatNumber } from '@/lib/format';
import { PAYMENT_TYPE_LABEL } from '@/lib/labels';
import { buyHoursSchema, type BuyHoursValues } from '@/lib/validation';
import type { PaymentType } from '@/api/types';
import { useMyProfile } from '../queries';

function useAfterPurchase() {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  return async () => {
    await Promise.all([
      ...['hours', 'payments', 'profile', 'pending'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      refreshUser(),
    ]);
  };
}

function BuyHoursCard({ hourPrice }: { hourPrice: number }) {
  const toast = useToast();
  const afterPurchase = useAfterPurchase();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BuyHoursValues>({ resolver: zodResolver(buyHoursSchema), defaultValues: { hours: 1 } });

  const hours = watch('hours');
  const valid = Number.isInteger(hours) && hours >= 1 && hours <= 100;

  const buy = useMutation({
    mutationFn: (v: BuyHoursValues) => clientApi.buyHours(v.hours),
    onSuccess: async (res) => {
      await afterPurchase();
      toast.success(`تمت إضافة الساعات. رصيدك المتاح الآن ${formatHours(res.hours.available)}.`);
    },
    onError: (err) => toast.error(err),
  });

  return (
    <Card>
      <CardHeader title="شراء ساعات" description={`سعر الساعة ${formatMoney(hourPrice)}. تُضاف الساعات فوراً ولا تنتهي صلاحيتها.`} />
      <form noValidate onSubmit={handleSubmit((v) => buy.mutate(v))} className="space-y-4">
        <Input
          label="عدد الساعات"
          type="number"
          inputMode="numeric"
          step={1}
          min={1}
          max={100}
          required
          hint="أعداد صحيحة من 1 إلى 100."
          error={errors.hours?.message}
          {...register('hours', { valueAsNumber: true })}
        />
        <div className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3" aria-live="polite">
          <span className="text-sm text-muted">الإجمالي</span>
          <span className="text-xl font-bold text-ink-strong">{valid ? formatMoney(hours * hourPrice) : '-'}</span>
        </div>
        <Button type="submit" loading={buy.isPending}>
          شراء (محاكاة)
        </Button>
      </form>
    </Card>
  );
}

function PremiumCard({ price, days }: { price: number; days: number }) {
  const toast = useToast();
  const afterPurchase = useAfterPurchase();
  const profile = useMyProfile();
  const until = profile.data?.untilPremium ?? null;
  const active = until !== null && new Date(until).getTime() > Date.now();

  const buy = useMutation({
    mutationFn: clientApi.buyPremium,
    onSuccess: async (res) => {
      await afterPurchase();
      toast.success(`العضوية المميزة سارية حتى ${formatDate(res.untilPremium)}`);
    },
    onError: (err) => toast.error(err),
  });

  return (
    <Card>
      <CardHeader title="العضوية المميزة" description={`${formatMoney(price)} لمدة ${days} يوماً.`} />
      <ul className="mb-4 space-y-2 text-sm text-ink">
        <li className="flex gap-2">
          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          شارة «عضو مميز / موثّق» وأفضلية في ترتيب المطابقة.
        </li>
        <li className="flex gap-2">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          إن جددت قبل الانتهاء، يمتد الاشتراك من تاريخ انتهائه الحالي لا من اليوم.
        </li>
      </ul>
      <p className="mb-4 text-xs text-muted">الشارة ليست تحققاً من الهوية. لا استرداد للاشتراك.</p>
      {active && until ? (
        <p className="mb-4">
          <Badge tone="premium">عضو مميز / موثّق</Badge>
          <span className="ms-2 text-sm text-ink">سارية حتى {formatDate(until)}</span>
        </p>
      ) : null}
      <Button onClick={() => buy.mutate()} loading={buy.isPending} disabled={profile.isPending}>
        {active ? 'تجديد العضوية (محاكاة)' : 'اشتراك (محاكاة)'}
      </Button>
    </Card>
  );
}

export function PaymentsPage() {
  const prices = useQuery({ queryKey: qk.prices, queryFn: clientApi.getPrices, staleTime: 60_000 });
  const [type, setType] = useState<PaymentType | ''>('');
  const [page, setPage] = useState(1);
  const listParams = { page, limit: 10, ...(type ? { type } : {}) };
  const history = useQuery({
    queryKey: qk.payments(listParams),
    queryFn: () => clientApi.listMyPayments(listParams),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader title="المدفوعات" description="اشترِ ساعات إضافية أو العضوية المميزة. التبادل بين الأعضاء بالساعات مجاني." />
      <SimulationNotice className="mb-6" />

      {prices.isError ? (
        <Card className="mb-6">
          <ErrorState error={prices.error} onRetry={() => void prices.refetch()} retrying={prices.isFetching} />
        </Card>
      ) : !prices.data ? (
        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : (
        <div className="mb-6 grid gap-6 lg:grid-cols-2">
          <BuyHoursCard hourPrice={Number(prices.data.hourPrice)} />
          <PremiumCard price={Number(prices.data.premiumPrice)} days={prices.data.premiumDays} />
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-lg font-bold">سجل المدفوعات (محاكاة)</h2>
        <StatusFilter
          label="النوع"
          value={type}
          options={PAYMENT_TYPE_LABEL}
          onChange={(v) => {
            setType(v);
            setPage(1);
          }}
        />
      </div>
      <PaginatedTable
        query={history}
        rowKey={(p) => p.id}
        onPageChange={setPage}
        caption="سجل المدفوعات المحاكاة"
        emptyTitle="لا مدفوعات بعد"
        emptyDescription="تظهر هنا مشترياتك من الساعات والعضوية."
        columns={[
          { key: 'date', header: 'التاريخ', cell: (p) => formatDate(p.createdAt) },
          { key: 'type', header: 'النوع', cell: (p) => <span className="font-semibold">{PAYMENT_TYPE_LABEL[p.type]}</span> },
          { key: 'amount', header: 'المبلغ', cell: (p) => <span className="font-bold tabular-nums">{formatMoney(p.amount)}</span> },
          { key: 'num', header: 'الرقم', hideOnMobile: true, cell: (p) => <span className="text-muted">{formatNumber(p.id)}</span> },
        ]}
      />
    </>
  );
}
