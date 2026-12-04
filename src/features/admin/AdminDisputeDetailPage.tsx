import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { adminApi } from '@/api/admin';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { DisputeDecision } from '@/api/types';
import { DisputeStatusBadge, OfferTypeBadge } from '@/components/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { formatDateTime, formatHours } from '@/lib/format';
import { AGREEMENT_DATE_LABEL, DISPUTE_DECISION_LABEL } from '@/lib/labels';
import { DeliveryCard } from '@/features/app/agreements/DeliveryCard';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

const DECISION_HELP: Record<DisputeDecision, string> = {
  FOR_PROVIDER: 'تنتقل الساعات كاملة إلى المقدّم وتصير الاتفاقية «مكتملة».',
  FOR_STUDENT: 'تعود الساعات كاملة إلى الطالب وتصير الاتفاقية «ملغاة».',
  SPLIT: 'تُقسَّم الساعات: حصة المقدّم تنتقل إليه والباقي يعود إلى الطالب، وتصير الاتفاقية «مكتملة».',
};

function DecisionForm({ disputeId, hours, ready }: { disputeId: number; hours: number; ready: boolean }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [decision, setDecision] = useState<DisputeDecision>('FOR_PROVIDER');
  const [providerHours, setProviderHours] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  // A split needs a whole number of hours from 1 to hours-1, so it is impossible for a 1-hour agreement.
  const canSplit = hours >= 2;
  const parsed = Number(providerHours);

  const decide = useMutation({
    mutationFn: () =>
      adminApi.decideDispute(disputeId, decision === 'SPLIT' ? { decision, providerHours: parsed } : { decision }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['disputes'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'disputes'] }),
      ]);
      toast.success('تم إصدار القرار');
      setConfirming(false);
    },
    onError: (err) => {
      setConfirming(false);
      toast.error(err);
    },
  });

  const review = () => {
    if (decision === 'SPLIT') {
      if (providerHours.trim() === '' || !Number.isInteger(parsed)) {
        setError('أدخل عدداً صحيحاً من الساعات');
        return;
      }
      if (parsed < 1 || parsed > hours - 1) {
        setError(`حصة المقدّم من 1 إلى ${hours - 1}`);
        return;
      }
    }
    setError(null);
    setConfirming(true);
  };

  return (
    <Card className="mb-6">
      <CardHeader title="قرار المدير" description="قرار واحد نهائي من ثلاثة، ولا استئناف عليه." />
      {!ready && (
        <Alert tone="warning" className="mb-4">
          الاعتراض غير جاهز للقرار بعد: ينتظر رد المقدّم أو انتهاء مهلة الرد.
        </Alert>
      )}
      <fieldset disabled={!ready || decide.isPending} className="space-y-3">
        <legend className="sr-only">نوع القرار</legend>
        {(Object.keys(DISPUTE_DECISION_LABEL) as DisputeDecision[]).map((d) => {
          const disabled = d === 'SPLIT' && !canSplit;
          return (
            <label
              key={d}
              className={cn(
                'flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors',
                decision === d ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2',
                disabled && 'cursor-not-allowed opacity-50',
              )}
            >
              <input
                type="radio"
                name="decision"
                value={d}
                checked={decision === d}
                disabled={disabled}
                onChange={() => {
                  setDecision(d);
                  setError(null);
                }}
                className="mt-1.5 h-4 w-4 accent-[rgb(var(--primary))]"
              />
              <span>
                <span className="block font-bold text-ink-strong">{DISPUTE_DECISION_LABEL[d]}</span>
                <span className="block text-sm text-muted">
                  {disabled ? 'غير ممكن لاتفاقية من ساعة واحدة.' : DECISION_HELP[d]}
                </span>
              </span>
            </label>
          );
        })}

        {decision === 'SPLIT' && (
          <Input
            label="حصة المقدّم بالساعات"
            type="number"
            inputMode="numeric"
            step={1}
            min={1}
            max={Math.max(1, hours - 1)}
            value={providerHours}
            onChange={(e) => setProviderHours(e.target.value)}
            hint={`عدد صحيح من 1 إلى ${hours - 1}. الباقي يعود إلى الطالب.`}
            error={error ?? undefined}
          />
        )}
      </fieldset>
      <Button className="mt-5" onClick={review} disabled={!ready}>
        إصدار القرار
      </Button>

      <ConfirmDialog
        open={confirming}
        title="إصدار القرار النهائي؟"
        description={`${DISPUTE_DECISION_LABEL[decision]}${decision === 'SPLIT' ? `: ${formatHours(parsed)} للمقدّم و${formatHours(hours - parsed)} للطالب` : ''}. لا يمكن التراجع عنه.`}
        confirmLabel="إصدار القرار"
        loading={decide.isPending}
        onConfirm={() => decide.mutate()}
        onCancel={() => setConfirming(false)}
      />
    </Card>
  );
}

export function AdminDisputeDetailPage() {
  useDocumentTitle('مراجعة اعتراض');
  const { id = '' } = useParams();
  const query = useQuery({ queryKey: qk.dispute(id), queryFn: () => clientApi.getDispute(id), enabled: id !== '' });

  const back = (
    <Link to="/admin/disputes" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
      العودة إلى الاعتراضات
    </Link>
  );

  if (query.isError) {
    return (
      <>
        {back}
        <Card>
          <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} />
        </Card>
      </>
    );
  }
  const d = query.data;
  if (!d) {
    return (
      <>
        {back}
        <Skeleton className="h-56" />
      </>
    );
  }
  const ag = d.agreement;

  return (
    <>
      {back}
      <Card className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">اعتراض على اتفاقية رقم {d.agreementId}</h1>
            {ag && (
              <p className="mt-1 text-sm text-muted">
                الطالب: {ag.student.name} · المقدّم: {ag.provider.name} · {formatHours(ag.hours)} · {AGREEMENT_DATE_LABEL[ag.type]}: {formatDateTime(ag.deliveryDate)}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {ag && <OfferTypeBadge type={ag.type} />}
            {d.status !== 'RESOLVED' && <Badge tone={d.readyForDecision ? 'brand' : 'neutral'}>{d.readyForDecision ? 'جاهز للقرار' : 'غير جاهز للقرار'}</Badge>}
            <DisputeStatusBadge status={d.status} />
          </div>
        </div>
        {ag && <p className="mt-4 rounded-xl bg-surface-2 p-4 text-sm text-ink">الطلب: {ag.request.description}</p>}
        <p className="mt-3 text-xs text-muted">
          فُتح في {formatDateTime(d.createdAt)} · مهلة رد المقدّم حتى {formatDateTime(d.replyDeadline)}
        </p>
      </Card>

      {/* The admin reviews what was delivered before deciding: a file for a service, a time for a lesson. */}
      {ag && <DeliveryCard delivery={ag} title={ag.type === 'LESSON' ? 'تأكيد الجلسة' : 'ما سلّمه المقدّم'} />}

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="سبب الطالب" />
          <p className="whitespace-pre-line text-ink">{d.reason}</p>
        </Card>
        <Card>
          <CardHeader title="رد المقدّم" />
          {d.providerReply ? (
            <p className="whitespace-pre-line text-ink">{d.providerReply}</p>
          ) : (
            <p className="text-sm text-muted">لم يرد المقدّم. إن انتهت المهلة يحكم المدير بناءً على كلام الطالب.</p>
          )}
        </Card>
      </div>

      {d.status === 'RESOLVED' && d.decision ? (
        <Alert tone="success" title={`القرار: ${DISPUTE_DECISION_LABEL[d.decision]}`}>
          {d.decision === 'SPLIT' && d.providerHours !== null && ag && (
            <p>
              حصة المقدّم {formatHours(d.providerHours)}، والباقي {formatHours(ag.hours - d.providerHours)} للطالب.
            </p>
          )}
          {d.resolvedAt && <p>صدر في {formatDateTime(d.resolvedAt)}.</p>}
        </Alert>
      ) : (
        ag && <DecisionForm disputeId={d.id} hours={ag.hours} ready={d.readyForDecision === true} />
      )}
    </>
  );
}
