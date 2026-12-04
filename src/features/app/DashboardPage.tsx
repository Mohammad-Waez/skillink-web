import { Link } from 'react-router-dom';
import { Clock, Lock, Wallet } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatCard } from '@/components/ui/StatCard';
import { useAuth } from '@/auth/AuthContext';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { EnableNotificationsButton } from './pending/EnableNotificationsButton';
import { usePending } from './pending/PendingProvider';
import { PENDING_META } from './pending/pendingConfig';
import { ProfileIncompleteBanner } from './ProfileIncompleteBanner';
import { useHoursSummary } from './queries';

function HoursSummarySection() {
  const hours = useHoursSummary();
  if (hours.isError) {
    return (
      <Card className="mb-6">
        <ErrorState error={hours.error} onRetry={() => void hours.refetch()} retrying={hours.isFetching} />
      </Card>
    );
  }
  const d = hours.data;
  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-3">
      <StatCard label="الرصيد الكلي" value={d ? formatNumber(d.total) : ''} hint="كل ما تملكه من ساعات" icon={Wallet} loading={!d} />
      <StatCard label="المحجوز" value={d ? formatNumber(d.reserved) : ''} hint="مجمّد في اتفاقيات قائمة" icon={Lock} tone="gold" loading={!d} />
      <StatCard label="المتاح" value={d ? formatNumber(d.available) : ''} hint="الكلي − المحجوز، وهو ما تنفقه" icon={Clock} tone="success" loading={!d} />
    </div>
  );
}

function PendingSection() {
  const pending = usePending();
  const data = pending.data;

  return (
    <Card>
      <CardHeader
        title="بانتظار إجراء منك"
        description="تُحدَّث الأرقام كل 30 ثانية."
        action={data && data.total > 0 ? <Badge tone="danger">{formatNumber(data.total)}</Badge> : undefined}
      />
      {pending.isError ? (
        <ErrorState error={pending.error} onRetry={() => void pending.refetch()} retrying={pending.isFetching} className="py-8" />
      ) : !data ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <>
          {data.total === 0 && (
            <p className="mb-4 rounded-lg bg-success-soft px-4 py-3 text-sm font-semibold text-success">
              لا شيء ينتظرك الآن.
            </p>
          )}
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PENDING_META.map((meta) => {
              const count = data[meta.key].count;
              const Icon = meta.icon;
              const active = count > 0;
              return (
                <li key={meta.key}>
                  <Link
                    to={meta.to}
                    className={cn(
                      'flex h-full items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-surface-2',
                      active ? 'border-danger/40' : 'border-line',
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                        active ? 'bg-danger-soft text-danger' : 'bg-surface-2 text-muted',
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink-strong">{meta.label}</span>
                      <span className="block text-xs text-muted">{meta.hint}</span>
                    </span>
                    <span
                      className={cn(
                        'min-w-8 rounded-full px-2 text-center text-sm font-bold leading-7',
                        active ? 'bg-danger-solid text-white' : 'bg-surface-2 text-muted',
                      )}
                    >
                      {formatNumber(count)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title={`مرحباً، ${user?.name ?? ''}`} description="هذا رصيد ساعاتك وما ينتظر إجراءك الآن." />
      <div className="mb-6">
        <ProfileIncompleteBanner />
      </div>
      <HoursSummarySection />
      <PendingSection />
      <Card className="mt-6">
        <CardHeader title="إشعارات المتصفح" description="اختيارية. تنبّهك بالجديد ما دام التطبيق مفتوحاً في المتصفح." />
        <EnableNotificationsButton />
      </Card>
    </>
  );
}
