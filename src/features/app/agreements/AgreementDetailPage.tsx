import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, Clock, Gavel, Lock, MapPin, Phone } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { Agreement } from '@/api/types';
import { useAuth } from '@/auth/AuthContext';
import { AgreementStatusBadge, OfferTypeBadge } from '@/components/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Avatar } from '@/components/ui/Avatar';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { formatDate, formatDateTime, formatHours, formatRemaining } from '@/lib/format';
import { AGREEMENT_DATE_LABEL, SESSION_TYPE_LABEL } from '@/lib/labels';
import { useNow } from '@/lib/useNow';
import { agreementActions, useInvalidateWorkflow } from '../workflow';
import { DeliverServiceModal } from './DeliverServiceModal';
import { DeliveryCard } from './DeliveryCard';
import { OpenDisputeModal } from './OpenDisputeModal';
import { RatingPanel } from './RatingPanel';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

type Confirm = 'lessonDone' | 'confirm' | 'cancel' | null;

function confirmCopy(kind: Exclude<Confirm, null>, type: Agreement['type']) {
  const lesson = type === 'LESSON';
  switch (kind) {
    case 'lessonDone':
      return {
        title: 'تأكيد انتهاء الجلسة؟',
        body: 'سيُطلب من الطالب تأكيد حضوره. إن لم يرد خلال المهلة يُؤكَّد تلقائياً.',
        label: 'تمت الجلسة',
        tone: 'primary' as const,
      };
    case 'confirm':
      return {
        title: lesson ? 'تأكيد حضور الدرس؟' : 'تأكيد استلام الخدمة؟',
        body: 'ستنتقل الساعات المحجوزة إلى المقدّم ولا يمكن التراجع.',
        label: lesson ? 'أؤكد حضور الدرس' : 'أؤكد استلام الخدمة',
        tone: 'primary' as const,
      };
    case 'cancel':
      return {
        title: 'إلغاء الاتفاقية؟',
        body: 'تعود الساعات المحجوزة كاملة إلى الطالب، ولا يمكن التراجع.',
        label: 'إلغاء الاتفاقية',
        tone: 'danger' as const,
      };
  }
}

interface TimelineStep {
  label: string;
  date: string | null;
  state: 'done' | 'current' | 'todo' | 'bad';
  note?: string;
}

function buildTimeline(a: Agreement, now: number): TimelineStep[] {
  const lesson = a.type === 'LESSON';
  const steps: TimelineStep[] = [
    { label: 'قُبل العرض وحُجزت الساعات', date: a.createdAt, state: 'done' },
    {
      label: lesson ? 'تمت الجلسة' : 'تم التسليم',
      date: a.deliveredAt,
      state: a.deliveredAt ? 'done' : a.status === 'ACTIVE' ? 'current' : 'todo',
      note: a.status === 'ACTIVE' ? `${AGREEMENT_DATE_LABEL[a.type]}: ${lesson ? formatDateTime(a.deliveryDate) : formatDate(a.deliveryDate)}` : undefined,
    },
  ];
  if (a.status === 'DISPUTED') {
    steps.push({ label: 'اعتراض الطالب بانتظار الحسم', date: null, state: 'bad' });
  } else if (a.status === 'CANCELLED') {
    steps.push({ label: 'أُلغيت الاتفاقية وعادت الساعات إلى الطالب', date: a.updatedAt, state: 'bad' });
  } else {
    steps.push({
      label: 'اكتملت وانتقلت الساعات إلى المقدّم',
      date: a.completedAt,
      state: a.completedAt ? 'done' : a.status === 'DELIVERED' ? 'current' : 'todo',
      note:
        a.status === 'DELIVERED' && a.autoConfirmAt
          ? `يُؤكَّد تلقائياً في ${formatDateTime(a.autoConfirmAt)} (بعد ${formatRemaining(new Date(a.autoConfirmAt).getTime() - now)})`
          : undefined,
    });
  }
  return steps;
}

function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="space-y-5">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-4">
          {i < steps.length - 1 && <span aria-hidden="true" className="absolute start-[0.95rem] top-8 h-[calc(100%-0.5rem)] w-px bg-line" />}
          <span
            className={cn(
              'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2',
              s.state === 'done' && 'border-success-solid bg-success-solid text-white',
              s.state === 'current' && 'border-primary bg-primary-soft text-primary',
              s.state === 'bad' && 'border-danger bg-danger-soft text-danger',
              s.state === 'todo' && 'border-line bg-surface text-muted',
            )}
          >
            {s.state === 'done' ? <Check className="h-4 w-4" aria-hidden="true" /> : <span className="h-2 w-2 rounded-full bg-current" />}
          </span>
          <div className="pt-0.5">
            <p className={cn('font-semibold', s.state === 'todo' ? 'text-muted' : 'text-ink-strong')}>{s.label}</p>
            {s.date && <p className="text-xs text-muted">{formatDateTime(s.date)}</p>}
            {s.note && <p className="text-xs text-muted">{s.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 text-lg font-bold text-ink-strong">{children}</dd>
    </div>
  );
}

export function AgreementDetailPage() {
  useDocumentTitle('تفاصيل الاتفاقية');
  const { id = '' } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const invalidate = useInvalidateWorkflow();
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [deliverOpen, setDeliverOpen] = useState(false);
  const now = useNow();

  const query = useQuery({ queryKey: qk.agreement(id), queryFn: () => clientApi.getAgreement(id), enabled: id !== '' });

  const act = useMutation({
    mutationFn: (kind: Exclude<Confirm, null>) =>
      kind === 'lessonDone' ? clientApi.markLessonDone(id) : kind === 'confirm' ? clientApi.confirmReceipt(id) : clientApi.cancelAgreement(id),
    onSuccess: async () => {
      await invalidate();
      setConfirm(null);
      toast.success('تم تنفيذ الإجراء');
    },
    onError: (err) => {
      setConfirm(null);
      toast.error(err);
    },
  });

  const back = (
    <Link to="/app/agreements" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
      العودة إلى الاتفاقيات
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
  const a = query.data;
  if (!a || !user) {
    return (
      <>
        {back}
        <Skeleton className="h-56" />
      </>
    );
  }

  const acts = agreementActions(a, user.id);
  const other = acts.isProvider ? a.student : a.provider;
  const hasActions = acts.canDeliverService || acts.canMarkLessonDone || acts.canProviderCancel || acts.canStudentCancel || acts.canConfirm || acts.canDispute;
  const text = confirm ? confirmCopy(confirm, a.type) : null;
  const lesson = a.type === 'LESSON';
  const lessonTime = new Date(a.deliveryDate).getTime();
  const lessonStarted = now >= lessonTime;

  return (
    <>
      {back}
      <Card className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={other.name} src={other.avatarUrl} size="lg" />
            <div>
              <p className="text-sm text-muted">{acts.isProvider ? 'الطالب' : 'المقدّم'}</p>
              <Link to={`/app/users/${other.id}`} className="text-xl font-bold text-ink-strong hover:underline">
                {other.name}
              </Link>
              <p className="text-sm text-muted">{a.request.skill.category.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <OfferTypeBadge type={a.type} />
            <AgreementStatusBadge status={a.status} />
          </div>
        </div>
        <p className="mt-5 whitespace-pre-line rounded-xl bg-surface-2 p-4 text-ink">{a.request.description}</p>
        <dl className="mt-5 grid gap-5 sm:grid-cols-3">
          <Fact label={a.status === 'ACTIVE' || a.status === 'DELIVERED' || a.status === 'DISPUTED' ? 'ساعات محجوزة' : 'الساعات'}>
            <span className="inline-flex items-center gap-2">
              {(a.status === 'ACTIVE' || a.status === 'DELIVERED' || a.status === 'DISPUTED') && (
                <Lock className="h-4 w-4 text-sun-600" aria-hidden="true" />
              )}
              {formatHours(a.hours)}
            </span>
          </Fact>
          <Fact label={AGREEMENT_DATE_LABEL[a.type]}>{lesson ? formatDateTime(a.deliveryDate) : formatDate(a.deliveryDate)}</Fact>
          <Fact label="نوع الجلسة">{SESSION_TYPE_LABEL[a.sessionType]}</Fact>
        </dl>
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="مسار الاتفاقية" />
          <Timeline steps={buildTimeline(a, now)} />
        </Card>

        <Card>
          <CardHeader title="التواصل" description="لا توجد دردشة في المنصة. التواصل بالهاتف." />
          {acts.showContact && other.phone ? (
            <div className="space-y-3">
              <a href={`tel:${other.phone}`} dir="ltr" className="flex items-center justify-end gap-3 rounded-xl border border-line p-4 text-lg font-bold text-primary hover:bg-surface-2">
                {other.phone}
                <Phone className="h-5 w-5" aria-hidden="true" />
              </a>
              {other.location && (
                <p className="flex items-center gap-2 text-sm text-ink">
                  <MapPin className="h-4 w-4 text-muted" aria-hidden="true" />
                  {other.location}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted">
              {a.status === 'CANCELLED' ? 'الاتفاقية ملغاة، فلا يظهر رقم الهاتف.' : 'لا تتوفر بيانات التواصل.'}
            </p>
          )}
        </Card>
      </div>

      {acts.studentMustWait && (
        <Alert tone="info" className="mb-6">
          <span className="flex items-center gap-2">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {lesson
              ? `يمكنك إلغاء الاتفاقية فقط إذا انتهى موعد الجلسة (${formatDateTime(a.deliveryDate)}) ولم يحضر المقدّم.`
              : `يمكنك إلغاء الاتفاقية فقط إذا انتهى موعد التسليم (${formatDate(a.deliveryDate)}) دون أن يسلّم المقدّم.`}
          </span>
        </Alert>
      )}

      {a.status === 'DISPUTED' && (
        <Alert tone="warning" title="الاتفاقية متنازع عليها" className="mb-6">
          <p>تبقى الساعات محجوزة حتى يحسم مدير المنصة الاعتراض.</p>
          {a.dispute && (
            <Link to={`/app/disputes/${a.dispute.id}`} className={buttonStyles({ variant: 'outline', size: 'sm', className: 'mt-3' })}>
              <Gavel className="h-4 w-4" aria-hidden="true" />
              {acts.isProvider && a.dispute.status === 'AWAITING_PROVIDER' ? 'الرد على الاعتراض' : 'عرض الاعتراض'}
            </Link>
          )}
        </Alert>
      )}

      {hasActions && (
        <Card className="mb-6">
          <CardHeader title="الإجراءات" />
          <div className="flex flex-wrap gap-3">
            {acts.canDeliverService && <Button onClick={() => setDeliverOpen(true)}>تسليم الخدمة</Button>}
            {acts.canMarkLessonDone && (
              <Button onClick={() => setConfirm('lessonDone')} disabled={!lessonStarted}>
                تمت الجلسة
              </Button>
            )}
            {acts.canConfirm && (
              <Button onClick={() => setConfirm('confirm')}>{lesson ? 'أؤكد حضور الدرس' : 'أؤكد استلام الخدمة'}</Button>
            )}
            {acts.canDispute && (
              <Button variant="outline" onClick={() => setDisputeOpen(true)}>
                اعتراض على التسليم
              </Button>
            )}
            {(acts.canProviderCancel || acts.canStudentCancel) && (
              <Button variant="outline" onClick={() => setConfirm('cancel')}>
                إلغاء الاتفاقية
              </Button>
            )}
          </div>
          {acts.canMarkLessonDone && !lessonStarted && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted">
              <Clock className="h-4 w-4" aria-hidden="true" />
              يمكنك تأكيد انتهاء الجلسة بعد موعدها، أي بعد {formatRemaining(lessonTime - now)}.
            </p>
          )}
          {acts.canConfirm && a.autoConfirmAt && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted">
              <Clock className="h-4 w-4" aria-hidden="true" />
              إن لم تؤكد أو تعترض، يُؤكَّد تلقائياً بعد {formatRemaining(new Date(a.autoConfirmAt).getTime() - now)}.
            </p>
          )}
        </Card>
      )}

      {a.deliveredAt && <DeliveryCard delivery={a} title={lesson ? 'تأكيد الجلسة' : 'التسليم'} />}

      {a.status === 'COMPLETED' && <RatingPanel agreementId={a.id} />}
      {a.status === 'CANCELLED' && <p className="text-sm text-muted">الاتفاقية ملغاة وللقراءة فقط.</p>}

      {deliverOpen && <DeliverServiceModal agreementId={a.id} onClose={() => setDeliverOpen(false)} />}
      {disputeOpen && <OpenDisputeModal agreementId={a.id} onClose={() => setDisputeOpen(false)} />}

      <ConfirmDialog
        open={confirm !== null}
        title={text?.title ?? ''}
        description={text?.body}
        confirmLabel={text?.label}
        tone={text?.tone}
        loading={act.isPending}
        onConfirm={() => confirm && act.mutate(confirm)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
