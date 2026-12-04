import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { Rating } from '@/api/types';
import { RatingStars } from '@/components/RatingStars';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { Textarea } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';
import { ratingSchema } from '@/lib/validation';
import { useInvalidateWorkflow } from '../workflow';

function RatingView({ title, rating }: { title: string; rating: Rating | null }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <p className="text-sm font-semibold text-muted">{title}</p>
      {rating ? (
        <>
          <RatingStars value={rating.stars} className="mt-1.5" />
          {rating.comment && <p className="mt-1.5 text-ink">{rating.comment}</p>}
        </>
      ) : (
        <p className="mt-1.5 text-sm text-muted">لم يُقيَّم بعد.</p>
      )}
    </div>
  );
}

/** Rate once per party (1-5 stars, optional comment). The server decides whether `canRate` is true. */
export function RatingPanel({ agreementId }: { agreementId: number }) {
  const toast = useToast();
  const invalidate = useInvalidateWorkflow();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({ queryKey: qk.agreementRatings(agreementId), queryFn: () => clientApi.getAgreementRatings(agreementId) });

  const rate = useMutation({
    mutationFn: () => clientApi.rateAgreement({ agreementId, stars, ...(comment.trim() ? { comment: comment.trim() } : {}) }),
    onSuccess: async () => {
      await invalidate();
      toast.success('تم إرسال تقييمك');
    },
    onError: (err) => toast.error(err),
  });

  const submit = () => {
    const parsed = ratingSchema.safeParse({ stars: stars || Number.NaN, comment });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'تحقق من التقييم');
      return;
    }
    setError(null);
    rate.mutate();
  };

  return (
    <Card className="mb-6">
      <CardHeader title="التقييم" description="يقيّم كل طرف الآخر مرة واحدة بعد الاكتمال، ولا يمكن تعديل التقييم بعد إرساله." />
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} className="py-6" />
      ) : !query.data ? (
        <Skeleton className="h-24" />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <RatingView title="تقييمك" rating={query.data.mine} />
            <RatingView title="تقييم الطرف الآخر لك" rating={query.data.theirs} />
          </div>
          {query.data.canRate && (
            <div className="space-y-3 rounded-xl bg-surface-2 p-4">
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-ink-strong">قيّم الطرف الآخر</legend>
                <div className="flex gap-1" role="radiogroup" aria-label="عدد النجوم">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={stars === n}
                      aria-label={`${n} من 5`}
                      onClick={() => setStars(n)}
                      className="rounded-md p-1"
                    >
                      <Star className={cn('h-8 w-8', n <= stars ? 'fill-sun-400 text-sun-400' : 'text-line')} aria-hidden="true" />
                    </button>
                  ))}
                </div>
                {error && (
                  <p role="alert" className="mt-1 text-xs font-medium text-danger">
                    {error}
                  </p>
                )}
              </fieldset>
              <Textarea label="تعليق (اختياري)" rows={3} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
              <Button onClick={submit} loading={rate.isPending}>
                إرسال التقييم
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
