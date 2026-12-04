import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowRight, Clock, Wallet } from 'lucide-react';
import { clientApi } from '@/api/client';
import { ApiError, errorMessages } from '@/api/errors';
import { qk } from '@/api/queryKeys';
import { useAuth } from '@/auth/AuthContext';
import { OfferTypeBadge, RequestStatusBadge } from '@/components/StatusBadge';
import { Alert } from '@/components/ui/Alert';
import { Avatar } from '@/components/ui/Avatar';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { formatDateTime, formatHours } from '@/lib/format';
import { SESSION_TYPE_LABEL } from '@/lib/labels';
import { isInsufficientHours, requestActions, useInvalidateWorkflow } from '../workflow';
import { MakeOfferModal } from './MakeOfferModal';
import { isLessonPast, offerWhen } from './offerText';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

type Confirm = 'reject' | 'cancel' | 'decline' | 'accept' | null;

const CONFIRM_TEXT = {
  reject: { title: 'رفض الطلب؟', body: 'سينتهي الطلب ولا يمكن التراجع.', label: 'رفض الطلب', tone: 'danger' as const },
  cancel: { title: 'إلغاء طلبك؟', body: 'سينتهي الطلب قبل أن يرد المقدّم.', label: 'إلغاء الطلب', tone: 'danger' as const },
  decline: { title: 'رفض العرض؟', body: 'سينتهي الطلب ولا يمكن التراجع.', label: 'رفض العرض', tone: 'danger' as const },
  accept: { title: 'قبول العرض؟', body: '', label: 'قبول وحجز الساعات', tone: 'primary' as const },
};

export function RequestDetailPage() {
  useDocumentTitle('تفاصيل الطلب');
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const invalidate = useInvalidateWorkflow();
  const [offerOpen, setOfferOpen] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [shortfall, setShortfall] = useState<string[] | null>(null);
  const [lessonPassed, setLessonPassed] = useState(false);

  const query = useQuery({ queryKey: qk.request(id), queryFn: () => clientApi.getRequest(id), enabled: id !== '' });

  const act = useMutation({
    mutationFn: async (kind: Exclude<Confirm, null>) => {
      switch (kind) {
        case 'reject':
          return clientApi.rejectRequest(id);
        case 'cancel':
          return clientApi.cancelRequest(id);
        case 'decline':
          return clientApi.declineOffer(id);
        case 'accept':
          return clientApi.acceptOffer(id);
      }
    },
    onSuccess: async (result, kind) => {
      await invalidate();
      setConfirm(null);
      if (kind === 'accept') {
        toast.success('تم قبول العرض وحُجزت الساعات');
        navigate(`/app/agreements/${(result as { id: number }).id}`);
      } else {
        toast.success('تم تنفيذ الإجراء');
      }
    },
    onError: (err, kind) => {
      const messages = errorMessages(err);
      const raw = err instanceof ApiError ? err.messages : [];
      setConfirm(null);
      if (kind === 'accept' && raw.some((m) => /lesson time has already passed/i.test(m))) {
        setLessonPassed(true);
        return;
      }
      if (kind === 'accept' && isInsufficientHours(raw)) {
        setShortfall(messages);
        return;
      }
      toast.error(err);
    },
  });

  const back = (
    <Link to="/app/requests" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
      العودة إلى الطلبات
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
  const r = query.data;
  if (!r || !user) {
    return (
      <>
        {back}
        <Skeleton className="h-48" />
      </>
    );
  }

  const a = requestActions(r, user.id);
  const other = a.isProvider ? r.student : r.provider;
  const hasActions = a.canOffer || a.canReject || a.canCancel || a.canAccept || a.canDecline;
  const confirmText = confirm ? CONFIRM_TEXT[confirm] : null;
  const offerHours = r.offerHours ?? 0;
  const lessonPast = isLessonPast(r);

  return (
    <>
      {back}
      <Card className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={other.name} src={other.avatarUrl} size="lg" />
            <div>
              <p className="text-sm text-muted">{a.isProvider ? 'طلب وارد من' : 'طلبك إلى'}</p>
              <Link to={`/app/users/${other.id}`} className="text-xl font-bold text-ink-strong hover:underline">
                {other.name}
              </Link>
              <p className="text-sm text-muted">المهارة: {r.skill.category.name}</p>
            </div>
          </div>
          <RequestStatusBadge status={r.status} />
        </div>

        <div className="mt-5 rounded-xl bg-surface-2 p-4">
          <p className="text-sm text-muted">وصف الطلب</p>
          <p className="mt-1 whitespace-pre-line text-ink">{r.description}</p>
        </div>
        <p className="mt-3 text-xs text-muted">
          أُرسل في {formatDateTime(r.createdAt)}
          {(r.status === 'PENDING' || r.status === 'OFFERED') && ` · ينتهي تلقائياً في ${formatDateTime(r.expiresAt)}`}
        </p>
      </Card>

      {r.offerHours !== null && (
        <Card className="mb-6">
          <CardHeader title="العرض" action={r.offerType ? <OfferTypeBadge type={r.offerType} /> : undefined} />
          <dl className="grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted">الساعات</dt>
              <dd className="text-2xl font-bold text-ink-strong">{formatHours(r.offerHours)}</dd>
            </div>
            <div>
              {r.offerType === 'LESSON' && r.offerLessonAt ? (
                <>
                  <dt className="text-sm text-muted">موعد الدرس</dt>
                  <dd className="text-xl font-bold text-ink-strong">{formatDateTime(r.offerLessonAt)}</dd>
                </>
              ) : (
                <>
                  <dt className="text-sm text-muted">مدة التسليم</dt>
                  <dd className="text-2xl font-bold text-ink-strong">{r.offerDeliveryDays} يوماً</dd>
                </>
              )}
            </div>
            <div>
              <dt className="text-sm text-muted">نوع الجلسة</dt>
              <dd className="text-2xl font-bold text-ink-strong">
                {r.offerSessionType ? SESSION_TYPE_LABEL[r.offerSessionType] : '-'}
              </dd>
            </div>
          </dl>
        </Card>
      )}

      {(lessonPassed || (lessonPast && a.canAccept)) && (
        <Alert tone="danger" title="فات موعد هذا الدرس" className="mb-6">
          لا يمكن قبول عرض درس بعد موعده. يمكنك رفض العرض وطلب عرض جديد من المقدّم.
        </Alert>
      )}

      {shortfall && (
        <Alert tone="danger" title="رصيدك المتاح لا يكفي لقبول هذا العرض" className="mb-6" messages={shortfall}>
          <Link to="/app/payments" className={buttonStyles({ variant: 'accent', size: 'sm', className: 'mt-2' })}>
            <Wallet className="h-4 w-4" aria-hidden="true" />
            اشترِ ساعات
          </Link>
        </Alert>
      )}

      {r.status === 'ACCEPTED' && (
        <Alert tone="success" className="mb-6">
          تم قبول العرض وأُنشئت اتفاقية.
          {r.agreement && (
            <Link to={`/app/agreements/${r.agreement.id}`} className="ms-2 font-semibold underline">
              فتح الاتفاقية
            </Link>
          )}
        </Alert>
      )}

      {hasActions ? (
        <Card>
          <CardHeader title="الإجراءات" />
          <div className="flex flex-wrap gap-3">
            {a.canOffer && <Button onClick={() => setOfferOpen(true)}>تقديم عرض</Button>}
            {a.canReject && (
              <Button variant="outline" onClick={() => setConfirm('reject')}>
                رفض الطلب
              </Button>
            )}
            {a.canCancel && (
              <Button variant="outline" onClick={() => setConfirm('cancel')}>
                إلغاء الطلب
              </Button>
            )}
            {a.canAccept && (
              <Button onClick={() => setConfirm('accept')} disabled={lessonPast || lessonPassed}>
                قبول العرض
              </Button>
            )}
            {a.canDecline && (
              <Button variant="outline" onClick={() => setConfirm('decline')}>
                رفض العرض
              </Button>
            )}
          </div>
          {a.isStudent && r.status === 'PENDING' && (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted">
              <Clock className="h-4 w-4" aria-hidden="true" />
              بانتظار عرض المقدّم. يمكنك إلغاء الطلب قبل أن يرد.
            </p>
          )}
        </Card>
      ) : (
        <p className="text-sm text-muted">لا إجراءات متاحة لهذا الطلب في حالته الحالية.</p>
      )}

      {offerOpen && <MakeOfferModal requestId={r.id} onClose={() => setOfferOpen(false)} />}

      <ConfirmDialog
        open={confirm !== null}
        title={confirmText?.title ?? ''}
        description={
          confirm === 'accept'
            ? `ستُحجز ${formatHours(offerHours)} من رصيدك المتاح. ${offerWhen(r)}. لا تنتقل الساعات إلى المقدّم إلا بعد تأكيدك ${r.offerType === 'LESSON' ? 'حضور الدرس' : 'استلام الخدمة'}.`
            : confirmText?.body
        }
        confirmLabel={confirmText?.label}
        tone={confirmText?.tone}
        loading={act.isPending}
        onConfirm={() => confirm && act.mutate(confirm)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
