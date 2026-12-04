import type { ReactElement, ReactNode } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CategoryAnalytics, NamedValue, TimeseriesPoint } from '@/api/types';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatNumber } from '@/lib/format';

/** Palette that reads on both the light and the dark theme. */
const CHART_COLORS = ['#3096F0', '#FDC428', '#2FA36B', '#E0566A', '#8C6FD6', '#56B0FA'];
const BLUE = CHART_COLORS[0];
const GOLD = CHART_COLORS[1];
const GREEN = CHART_COLORS[2];

const axisTick = { fill: 'currentColor', fontSize: 12 };
const tooltipStyle = {
  background: 'rgb(var(--surface))',
  border: '1px solid rgb(var(--line))',
  borderRadius: 10,
  color: 'rgb(var(--ink-strong))',
  direction: 'rtl' as const,
};

/** Tick text and grid lines follow the theme through currentColor. */
function ChartFrame({ height, children }: { height: number; children: ReactNode }) {
  return (
    <div className="text-muted" dir="ltr" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children as ReactElement}
      </ResponsiveContainer>
    </div>
  );
}

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('ar-u-nu-latn', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });

export function ActivityChart({ data }: { data: TimeseriesPoint[] }) {
  return (
    <ChartFrame height={300}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} />
        <XAxis dataKey="date" tick={axisTick} tickFormatter={shortDate} minTickGap={24} />
        <YAxis allowDecimals={false} tick={axisTick} />
        <Tooltip contentStyle={tooltipStyle} labelFormatter={(l) => shortDate(String(l))} />
        <Legend />
        <Line type="monotone" dataKey="newUsers" name="مستخدمون جدد" stroke={BLUE} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="requests" name="طلبات" stroke={GOLD} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="completedAgreements" name="اتفاقيات مكتملة" stroke={GREEN} strokeWidth={2} dot={false} />
      </LineChart>
    </ChartFrame>
  );
}

/** Hours and revenue have different scales, so each gets its own Y axis. */
export function HoursRevenueChart({ data }: { data: TimeseriesPoint[] }) {
  return (
    <ChartFrame height={300}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} />
        <XAxis dataKey="date" tick={axisTick} tickFormatter={shortDate} minTickGap={24} />
        <YAxis yAxisId="hours" allowDecimals={false} tick={axisTick} />
        <YAxis yAxisId="revenue" orientation="right" allowDecimals={false} tick={axisTick} />
        <Tooltip contentStyle={tooltipStyle} labelFormatter={(l) => shortDate(String(l))} />
        <Legend />
        <Area yAxisId="hours" type="monotone" dataKey="hoursTransferred" name="ساعات منقولة" stroke={BLUE} fill={BLUE} fillOpacity={0.25} strokeWidth={2} />
        <Area yAxisId="revenue" type="monotone" dataKey="revenue" name="الإيراد (محاكاة)" stroke={GOLD} fill={GOLD} fillOpacity={0.25} strokeWidth={2} />
      </AreaChart>
    </ChartFrame>
  );
}

/** Grouped bars of offers versus wants. Categories with gap > 0 (more wants than offers) are highlighted. */
export function CategoriesChart({ data }: { data: CategoryAnalytics[] }) {
  return (
    <ChartFrame height={Math.max(260, data.length * 52 + 70)}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} horizontal={false} />
        <XAxis type="number" allowDecimals={false} tick={axisTick} />
        <YAxis type="category" dataKey="name" width={96} tick={axisTick} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend />
        <Bar dataKey="offers" name="يقدّمون" fill={BLUE} radius={[0, 4, 4, 0]} />
        <Bar dataKey="wants" name="يريدون" radius={[0, 4, 4, 0]}>
          {data.map((c) => (
            <Cell key={c.id} fill={c.gap > 0 ? '#E0566A' : GOLD} />
          ))}
        </Bar>
      </BarChart>
    </ChartFrame>
  );
}

export function DonutChart({ data, labels }: { data: NamedValue[]; labels?: Record<string, string> }) {
  const rows = data.map((d) => ({ ...d, label: labels?.[d.name] ?? d.name }));
  const total = rows.reduce((sum, r) => sum + r.value, 0);
  if (total === 0) return <EmptyState className="py-8" title="لا بيانات بعد" />;
  return (
    <div>
      <ChartFrame height={200}>
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="label" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
            {rows.map((r, i) => (
              <Cell key={r.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ChartFrame>
      <ul className="mt-2 space-y-1.5 text-sm">
        {rows.map((r, i) => (
          <li key={r.name} className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
            <span className="flex-1 text-ink">{r.label}</span>
            <span className="font-bold tabular-nums text-ink-strong">{formatNumber(r.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Always five bars, one per star, even when a bucket is empty. */
export function StarsChart({ data }: { data: NamedValue[] }) {
  const rows = [1, 2, 3, 4, 5].map((n) => ({
    stars: `${n} ★`,
    value: data.find((d) => Number(d.name) === n)?.value ?? 0,
  }));
  return (
    <ChartFrame height={240}>
      <BarChart data={rows} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.15} vertical={false} />
        <XAxis dataKey="stars" tick={axisTick} />
        <YAxis allowDecimals={false} tick={axisTick} />
        <Tooltip contentStyle={tooltipStyle} />
        <Bar dataKey="value" name="عدد التقييمات" fill={GOLD} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartFrame>
  );
}
