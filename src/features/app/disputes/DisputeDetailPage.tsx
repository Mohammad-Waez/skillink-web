import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import { useAuth } from '@/auth/AuthContext';
import { DisputeStatusBadge, OfferTypeBadge } from '@/components/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatDateTime, formatHours } from '@/lib/format';
import { AGREEMENT_DATE_LABEL, DISPUTE_DECISION_LABEL } from '@/lib/labels';
import { disputeReplySchema, type DisputeReplyValues } from '@/lib/validation';
import { DeliveryCard } from '../agreements/DeliveryCard';
import { canReplyToDispute, useInvalidateWorkflow } from '../workflow';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

function ReplyForm({ disputeId }: { disputeId: number }) {
  const toast = useToast();
  const invalidate = useInvalidateWorkflow();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DisputeReplyValues>({ resolver: zodResolver(disputeReplySchema), defaultValues: { reply: '' } });

  const reply = useMutation({
    mutationFn: (v: DisputeReplyValues) => clientApi.replyToDispute(disputeId, v.reply),
    onSuccess: async () => {
      await invalidate();
      toast.success('تم إرسال ردك وأصبح الاعتراض جاهزاً لقرار المدير');
    },
    onError: (err) => toast.error(err),
  });

  return (
    <Card className="mb-6">
      <CardHeader title="ردّك على الاعتراض" description="نص فقط، بدون مرفقات. أرسل ردك قبل انتهاء المهلة، وإلا يحكم المدير بناءً على كلام الطالب." />
      <form noValidate onSubmit={handleSubmit((v) => reply.mutate(v))} className="space-y-4">
        <Textarea label="الرد" required rows={5} maxLength={1000} error={errors.reply?.message} {...register('reply')} />
        <Button type="submit" loading={reply.isPending}>
          إرسال الرد
        </Button>
      </form>
    </Card>
  );
}

export function DisputeDetailPage() {
  useDocumentTitle('تفاصيل الاعتراض');
  const { id = '' } = useParams();
  const { user } = useAuth();
  const query = useQuery({ queryKey: qk.dispute(id), queryFn: () => clientApi.getDispute(id), enabled: id !== '' });

  const back = (
    <Link to="/app/disputes" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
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
  if (!d || !user) {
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
            <DisputeStatusBadge status={d.status} />
          </div>
        </div>
        {ag && <p className="mt-4 rounded-xl bg-surface-2 p-4 text-sm text-ink">الطلب: {ag.request.description}</p>}
        <p className="mt-3 text-xs text-muted">
          فُتح في {formatDateTime(d.createdAt)}
          {d.status === 'AWAITING_PROVIDER' && ` · مهلة رد المقدّم حتى ${formatDateTime(d.replyDeadline)}`}
        </p>
        {ag && (
          <Link to={`/app/agreements/${ag.id}`} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
            فتح الاتفاقية
          </Link>
        )}
      </Card>

      {ag && <DeliveryCard delivery={ag} title={ag.type === 'LESSON' ? 'تأكيد الجلسة' : 'ما سلّمه المقدّم'} />}

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="سبب الاعتراض" />
          <p className="whitespace-pre-line text-ink">{d.reason}</p>
        </Card>
        <Card>
          <CardHeader title="رد المقدّم" />
          {d.providerReply ? (
            <p className="whitespace-pre-line text-ink">{d.providerReply}</p>
          ) : (
            <p className="text-sm text-muted">لم يرد المقدّم بعد.</p>
          )}
        </Card>
      </div>

      {d.status === 'RESOLVED' && d.decision && (
        <Alert tone="success" title={`قرار المدير: ${DISPUTE_DECISION_LABEL[d.decision]}`} className="mb-6">
          {d.decision === 'SPLIT' && d.providerHours !== null && ag && (
            <p>
              حصة المقدّم {formatHours(d.providerHours)}، والباقي ({formatHours(ag.hours - d.providerHours)}) عاد إلى الطالب.
            </p>
          )}
          {d.resolvedAt && <p>صدر في {formatDateTime(d.resolvedAt)}. القرار نهائي ولا استئناف عليه.</p>}
        </Alert>
      )}

      {canReplyToDispute(d, user.id) && <ReplyForm disputeId={d.id} />}
      {d.status === 'OPEN' && <p className="text-sm text-muted">الاعتراض لدى مدير المنصة بانتظار القرار.</p>}
    </>
  );
}
