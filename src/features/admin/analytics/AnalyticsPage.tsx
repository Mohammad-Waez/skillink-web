import { useState, type ReactNode } from 'react';
import { useIsFetching, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  BadgeCheck,
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  Gavel,
  Handshake,
  Percent,
  RefreshCw,
  Star,
  TrendingUp,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { adminApi } from '@/api/admin';
import { qk } from '@/api/queryKeys';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatCard } from '@/components/ui/StatCard';
import { Table } from '@/components/ui/Table';
import { formatDecimal, formatMoney, formatNumber, formatPercent } from '@/lib/format';
import {
  AGREEMENT_STATUS_LABEL,
  DISPUTE_DECISION_LABEL,
  PAYMENT_TYPE_LABEL,
  REQUEST_STATUS_LABEL,
  SESSION_LABEL,
} from '@/lib/labels';
import { cn } from '@/lib/cn';
import { ActivityChart, CategoriesChart, DonutChart, HoursRevenueChart, StarsChart } from './Charts';

const STALE = 60_000; // the server caches analytics for 60 seconds

type Days = 7 | 30 | 90;
const DAY_OPTIONS: Days[] = [7, 30, 90];

/** Shared wrapper: skeleton while loading, error with retry, empty state, or the content. */
function Section<T>({
  query,
  isEmpty,
  emptyTitle,
  skeletonHeight,
  children,
}: {
  query: { data?: T; isError: boolean; error: unknown; isFetching: boolean; refetch: () => unknown };
  isEmpty?: (data: T) => boolean;
  emptyTitle: string;
  skeletonHeight: string;
  children: (data: T) => ReactNode;
}) {
  if (query.isError) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} className="py-10" />;
  }
  if (query.data === undefined) return <Skeleton className={skeletonHeight} />;
  if (isEmpty?.(query.data)) return <EmptyState className="py-10" title={emptyTitle} />;
  return <>{children(query.data)}</>;
}

function Kpis() {
  const q = useQuery({ queryKey: qk.analytics('overview'), queryFn: adminApi.getAnalyticsOverview, staleTime: STALE });
  const d = q.data;

  if (q.isError) {
    return (
      <Card className="mb-6">
        <ErrorState error={q.error} onRetry={() => void q.refetch()} retrying={q.isFetching} />
      </Card>
    );
  }

  const cards: { label: string; value: string; hint?: string; icon: LucideIcon; tone?: 'brand' | 'gold' | 'success' | 'danger' | 'neutral' }[] = d
    ? [
        { label: 'إجمالي المستخدمين', value: formatNumber(d.totalUsers), icon: Users },
        { label: 'مستخدمون جدد (7 أيام)', value: formatNumber(d.newUsers7d), icon: UserPlus, tone: 'success' },
        { label: 'اتفاقيات نشطة', value: formatNumber(d.activeAgreements), icon: Handshake },
        { label: 'اتفاقيات مكتملة', value: formatNumber(d.completedAgreements), icon: CheckCircle2, tone: 'success' },
        { label: 'نسبة الإكمال', value: formatPercent(d.completionRate), hint: 'من كل الاتفاقيات', icon: Percent, tone: 'success' },
        { label: 'ساعات منقولة', value: formatNumber(d.hoursTransferred), icon: Clock, tone: 'gold' },
        { label: 'متوسط الساعات للاتفاقية', value: formatDecimal(d.avgHoursPerAgreement, 2), icon: Activity, tone: 'neutral' },
        { label: 'الإيراد (محاكاة)', value: formatMoney(d.revenue), icon: Banknote, tone: 'gold' },
        {
          label: 'متوسط التقييم',
          value: d.ratingAverage === null ? '-' : `${formatDecimal(d.ratingAverage)} / 5`,
          hint: `${formatNumber(d.ratingCount)} تقييم`,
          icon: Star,
          tone: 'gold',
        },
        { label: 'اعتراضات مفتوحة', value: formatNumber(d.openDisputes), icon: Gavel, tone: d.openDisputes > 0 ? 'danger' : 'neutral' },
        { label: 'نسبة الاعتراضات', value: formatPercent(d.disputeRate), icon: TrendingUp, tone: 'danger' },
        { label: 'أعضاء مميزون فعّالون', value: formatNumber(d.premiumActive), icon: BadgeCheck, tone: 'gold' },
        { label: 'شركات معتمدة', value: formatNumber(d.companiesApproved), icon: Building2 },
      ]
    : [];

  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {d
        ? cards.map((c) => <StatCard key={c.label} label={c.label} value={c.value} hint={c.hint} icon={c.icon} tone={c.tone} />)
        : Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28" />)}
    </div>
  );
}

function DaysSelector({ value, onChange }: { value: Days; onChange: (d: Days) => void }) {
  return (
    <div role="group" aria-label="عدد الأيام" className="inline-flex rounded-xl bg-surface-2 p-1">
      {DAY_OPTIONS.map((d) => (
        <button
          key={d}
          type="button"
          aria-pressed={value === d}
          onClick={() => onChange(d)}
          className={cn(
            'rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors',
            value === d ? 'bg-surface text-primary shadow-card' : 'text-muted hover:text-ink-strong',
          )}
        >
          {formatNumber(d)} يوماً
        </button>
      ))}
    </div>
  );
}

function TimeseriesSection() {
  const [days, setDays] = useState<Days>(30);
  const q = useQuery({
    queryKey: qk.analytics('timeseries', days),
    queryFn: () => adminApi.getAnalyticsTimeseries(days),
    staleTime: STALE,
  });
  const empty = (rows: { newUsers: number; requests: number; completedAgreements: number; hoursTransferred: number; revenue: number }[]) =>
    rows.every((r) => r.newUsers + r.requests + r.completedAgreements + r.hoursTransferred + r.revenue === 0);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">النشاط عبر الزمن</h2>
        <DaysSelector value={days} onChange={setDays} />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="المستخدمون والطلبات والاتفاقيات المكتملة" />
          <Section query={q} isEmpty={empty} emptyTitle="لا نشاط في هذه الفترة" skeletonHeight="h-[300px]">
            {(data) => <ActivityChart data={data} />}
          </Section>
        </Card>
        <Card>
          <CardHeader title="الساعات المنقولة والإيراد" description="لكل منهما محور خاص: الساعات على اليسار والإيراد على اليمين." />
          <Section query={q} isEmpty={empty} emptyTitle="لا نشاط في هذه الفترة" skeletonHeight="h-[300px]">
            {(data) => <HoursRevenueChart data={data} />}
          </Section>
        </Card>
      </div>
    </>
  );
}

function CategoriesSection() {
  const q = useQuery({ queryKey: qk.analytics('categories'), queryFn: adminApi.getAnalyticsCategories, staleTime: STALE });
  return (
    <Card className="mb-6">
      <CardHeader
        title="العرض والطلب حسب التصنيف"
        description="التصنيفات التي يزيد فيها من يريدون على من يقدّمون تُعلَّم بالأحمر وتحتاج مقدّمين أكثر."
      />
      <Section query={q} isEmpty={(d) => d.length === 0} emptyTitle="لا تصنيفات بعد" skeletonHeight="h-72">
        {(data) => (
          <div className="space-y-6">
            <CategoriesChart data={data} />
            <div className="overflow-hidden rounded-xl border border-line">
              <Table
                caption="تفاصيل التصنيفات"
                rows={data}
                rowKey={(c) => c.id}
                columns={[
                  { key: 'name', header: 'التصنيف', cell: (c) => <span className="font-semibold text-ink-strong">{c.name}</span> },
                  { key: 'offers', header: 'يقدّمون', cell: (c) => formatNumber(c.offers) },
                  { key: 'wants', header: 'يريدون', cell: (c) => formatNumber(c.wants) },
                  {
                    key: 'gap',
                    header: 'الفجوة',
                    cell: (c) => (c.gap > 0 ? <Badge tone="danger">تحتاج مقدّمين أكثر ({formatNumber(c.gap)})</Badge> : <span className="text-muted">-</span>),
                  },
                  { key: 'done', header: 'اتفاقيات مكتملة', hideOnMobile: true, cell: (c) => formatNumber(c.completedAgreements) },
                  { key: 'hours', header: 'ساعات متداولة', hideOnMobile: true, cell: (c) => formatNumber(c.hoursTraded) },
                ]}
              />
            </div>
          </div>
        )}
      </Section>
    </Card>
  );
}

function DistributionsSection() {
  const q = useQuery({ queryKey: qk.analytics('distributions'), queryFn: adminApi.getAnalyticsDistributions, staleTime: STALE });
  const donuts = [
    { title: 'الاتفاقيات حسب الحالة', key: 'agreementsByStatus', labels: AGREEMENT_STATUS_LABEL },
    { title: 'الطلبات حسب الحالة', key: 'requestsByStatus', labels: REQUEST_STATUS_LABEL },
    { title: 'الإيراد حسب النوع', key: 'revenueByType', labels: PAYMENT_TYPE_LABEL },
    { title: 'الاعتراضات حسب القرار', key: 'disputesByDecision', labels: DISPUTE_DECISION_LABEL },
    { title: 'المستخدمون حسب نوع الجلسة', key: 'usersBySessionPreference', labels: SESSION_LABEL },
  ] as const;

  return (
    <>
      <h2 className="mb-3 text-lg font-bold">التوزيعات</h2>
      <div className="mb-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {donuts.map((d) => (
          <Card key={d.key}>
            <CardHeader title={d.title} />
            <Section query={q} emptyTitle="لا بيانات" skeletonHeight="h-64">
              {(data) => <DonutChart data={data[d.key]} labels={d.labels} />}
            </Section>
          </Card>
        ))}
        <Card>
          <CardHeader title="التقييمات حسب النجوم" />
          <Section query={q} emptyTitle="لا بيانات" skeletonHeight="h-60">
            {(data) => <StarsChart data={data.ratingsByStars} />}
          </Section>
        </Card>
      </div>
    </>
  );
}

export function AnalyticsPage() {
  const queryClient = useQueryClient();
  const fetching = useIsFetching({ queryKey: ['analytics'] }) > 0;

  return (
    <>
      <PageHeader
        title="لوحة التحليلات"
        description="تُحفظ البيانات في ذاكرة الخادم 60 ثانية، فقد يتأخر التحديث بعد الضغط على الزر."
        actions={
          <Button variant="outline" onClick={() => void queryClient.invalidateQueries({ queryKey: ['analytics'] })} loading={fetching}>
            {!fetching && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
            تحديث
          </Button>
        }
      />
      <Kpis />
      <TimeseriesSection />
      <CategoriesSection />
      <DistributionsSection />
    </>
  );
}
