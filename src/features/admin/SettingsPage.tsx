import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Play } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { errorMessages } from '@/api/errors';
import { qk } from '@/api/queryKeys';
import type { RunTasksResult, Setting } from '@/api/types';
import { PageHeader } from '@/components/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatDateTime, formatNumber } from '@/lib/format';

/** Hints from the key name. The server is the real validator and its message is shown on error. */
function hintFor(key: string): string {
  if (/PRICE/.test(key)) return 'رقم ≥ 0';
  if (/HOURS|DAYS|MAX|LIMIT|COUNT|GIFT|GRANT/.test(key)) return 'عدد صحيح موجب';
  if (/PERCENT|RATE|COMMISSION/.test(key)) return 'رقم ضمن الحدود المسموحة';
  return 'يتحقق الخادم من النوع والحدود';
}

function SettingRow({ setting }: { setting: Setting }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [value, setValue] = useState(setting.value);
  const [error, setError] = useState<string | null>(null);
  const dirty = value.trim() !== setting.value;

  const save = useMutation({
    mutationFn: () => adminApi.updateSetting(setting.key, value.trim()),
    onSuccess: async () => {
      setError(null);
      await queryClient.invalidateQueries({ queryKey: qk.adminSettings });
      toast.success('تم حفظ الإعداد');
    },
    // The server's validation message (for example: "HOUR_PRICE" must be a number >= 0) is shown inline.
    onError: (err) => setError(errorMessages(err, { exact: true }).join(' ')),
  });

  return (
    <li className="py-4">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim() === '') {
            setError('القيمة مطلوبة');
            return;
          }
          save.mutate();
        }}
        className="flex flex-wrap items-start gap-3"
      >
        <div className="min-w-[14rem] flex-1">
          <Input
            label={setting.key}
            dir="ltr"
            className="text-end"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            hint={`${hintFor(setting.key)} · آخر تعديل ${formatDateTime(setting.updatedAt)}`}
            error={error ?? undefined}
          />
        </div>
        <Button type="submit" variant="outline" className="mt-[1.65rem]" disabled={!dirty} loading={save.isPending}>
          حفظ
        </Button>
      </form>
    </li>
  );
}

function TasksCard() {
  const [result, setResult] = useState<RunTasksResult | null>(null);
  const toast = useToast();
  const run = useMutation({
    mutationFn: adminApi.runTasks,
    onSuccess: (res) => setResult(res),
    onError: (err) => toast.error(err),
  });

  return (
    <Card className="mb-6">
      <CardHeader
        title="المهام المجدولة"
        description="تشغيل المهمة الآن يدوياً: إنهاء الطلبات التي مرّ عليها 3 أيام دون رد، والتأكيد التلقائي للتسليمات، ومنح الشركات ساعاتها الشهرية."
        action={
          <Button onClick={() => run.mutate()} loading={run.isPending}>
            {!run.isPending && <Play className="h-4 w-4" aria-hidden="true" />}
            تشغيل الآن
          </Button>
        }
      />
      {result &&
        (result.skipped ? (
          <Alert tone="info">تم تخطي التشغيل لأن المهمة تعمل حالياً. حاول بعد قليل.</Alert>
        ) : (
          <dl className="grid gap-3 sm:grid-cols-3">
            {[
              ['طلبات انتهت', result.expiredRequests],
              ['تسليمات أُكّدت تلقائياً', result.autoConfirmed],
              ['شركات مُنحت ساعاتها', result.companiesGranted],
            ].map(([label, n]) => (
              <div key={label} className="rounded-xl bg-surface-2 p-4">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-2xl font-bold text-ink-strong">{formatNumber(Number(n))}</dd>
              </div>
            ))}
          </dl>
        ))}
    </Card>
  );
}

export function SettingsPage() {
  const query = useQuery({ queryKey: qk.adminSettings, queryFn: adminApi.listSettings });

  return (
    <>
      <PageHeader title="الإعدادات" description="الأسعار والمهل والحدود. تُقرأ من الخادم ولا تُكتب داخل الكود، ويسري التعديل فوراً." />
      <TasksCard />
      <Card>
        <CardHeader title="قيم الإعدادات" />
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} className="py-8" />
        ) : !query.data ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {query.data.map((s) => (
              <SettingRow key={s.key} setting={s} />
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
