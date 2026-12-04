import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowRight, HandHelping, MapPin } from 'lucide-react';
import { clientApi } from '@/api/client';
import { qk } from '@/api/queryKeys';
import type { PublicSkill } from '@/api/types';
import { RatingStars } from '@/components/RatingStars';
import { UserBadges } from '@/components/UserBadges';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/auth/AuthContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate, formatNumber } from '@/lib/format';
import { SESSION_LABEL } from '@/lib/labels';
import { CreateRequestModal } from './requests/CreateRequestModal';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

function SkillList({
  title,
  skills,
  empty,
  onRequest,
}: {
  title: string;
  skills: PublicSkill[];
  empty: string;
  onRequest?: (skill: PublicSkill) => void;
}) {
  return (
    <Card>
      <CardHeader title={title} />
      {skills.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {skills.map((s) => (
            <li key={s.id} className="rounded-xl border border-line p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{s.category.name}</Badge>
                {s.isPrimary && <Badge tone="premium">أساسية</Badge>}
              </div>
              <p className="mt-2 text-ink">{s.description}</p>
              {onRequest && (
                <Button size="sm" className="mt-3" onClick={() => onRequest(s)}>
                  <HandHelping className="h-4 w-4" aria-hidden="true" />
                  اطلب هذه الخدمة
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ReviewsSection({ userId }: { userId: string }) {
  const [page, setPage] = useState(1);
  const ratings = useQuery({
    queryKey: qk.userRatings(userId, page),
    queryFn: () => clientApi.getUserRatings(userId, { page, limit: 10 }),
    placeholderData: keepPreviousData,
  });
  const data = ratings.data;

  return (
    <Card padded={false}>
      <div className="p-5 pb-0 sm:p-6 sm:pb-0">
        <CardHeader title="التقييمات" />
      </div>
      {ratings.isError ? (
        <ErrorState error={ratings.error} onRetry={() => void ratings.refetch()} retrying={ratings.isFetching} />
      ) : !data ? (
        <div className="space-y-3 p-5 pt-0 sm:p-6 sm:pt-0">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState className="py-10" title="لا تقييمات بعد" description="تظهر هنا تقييمات من أنهوا اتفاقيات مكتملة مع هذا العضو." />
      ) : (
        <>
          <ul className="divide-y divide-line px-5 sm:px-6">
            {data.items.map((r) => (
              <li key={r.id} className="py-4">
                <div className="flex items-center gap-3">
                  <Avatar name={r.rater.name} src={r.rater.avatarUrl} size="sm" />
                  <span className="font-semibold text-ink-strong">{r.rater.name}</span>
                  <span className="ms-auto text-xs text-muted">{formatDate(r.createdAt)}</span>
                </div>
                <RatingStars value={r.stars} className="mt-2" />
                {r.comment && <p className="mt-1.5 text-ink">{r.comment}</p>}
              </li>
            ))}
          </ul>
          <div className="border-t border-line">
            <Pagination meta={data.meta} onPageChange={setPage} disabled={ratings.isFetching} />
          </div>
        </>
      )}
    </Card>
  );
}

export function PublicProfilePage() {
  useDocumentTitle('ملف عضو');
  const { id = '' } = useParams();
  const { user } = useAuth();
  const [requesting, setRequesting] = useState<PublicSkill | null>(null);
  const profile = useQuery({ queryKey: qk.publicProfile(id), queryFn: () => clientApi.getPublicProfile(id), enabled: id !== '' });

  const back = (
    <Link to="/app/matching" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
      العودة إلى المطابقة
    </Link>
  );

  if (profile.isError) {
    return (
      <>
        {back}
        <Card>
          <ErrorState error={profile.error} title="تعذّر فتح الملف" onRetry={() => void profile.refetch()} retrying={profile.isFetching} />
        </Card>
      </>
    );
  }
  const p = profile.data;
  if (!p) {
    return (
      <>
        {back}
        <Skeleton className="mb-4 h-40" />
        <Skeleton className="h-48" />
      </>
    );
  }

  return (
    <>
      {back}
      <Card className="mb-6">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar name={p.name} src={p.avatarUrl} size="lg" className="h-20 w-20 text-2xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold">{p.name}</h1>
              <UserBadges badges={p.badges} />
            </div>
            <RatingStars value={p.ratingAverage} count={p.ratingCount} size="md" />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
              <span>{SESSION_LABEL[p.sessionPreference]}</span>
              {p.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {p.location}
                </span>
              )}
              <span>عضو منذ {formatDate(p.createdAt)}</span>
            </div>
            <p className="text-sm text-muted">
              اتفاقيات مكتملة كمقدّم: {formatNumber(p.badges.progress.completedAsProvider)}
            </p>
          </div>
        </div>
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <SkillList
          title="يقدّم"
          skills={p.skills.filter((s) => s.kind === 'OFFER')}
          empty="لم يضف مهارة يقدّمها."
          onRequest={user && user.id !== p.id ? setRequesting : undefined}
        />
        <SkillList title="يريد تعلّم" skills={p.skills.filter((s) => s.kind === 'WANT')} empty="لم يضف مهارة يريدها." />
      </div>

      <ReviewsSection userId={id} />

      {requesting && (
        <CreateRequestModal
          skills={[{ id: requesting.id, categoryName: requesting.category.name, description: requesting.description }]}
          providerName={p.name}
          onClose={() => setRequesting(null)}
        />
      )}
    </>
  );
}
