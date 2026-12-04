import { Link } from 'react-router-dom';
import { BadgeCheck, HandHelping, MapPin, Repeat2 } from 'lucide-react';
import type { MatchItem } from '@/api/types';
import { RatingStars } from '@/components/RatingStars';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { SESSION_LABEL } from '@/lib/labels';

/**
 * One person, once. matchedSkills lists all of their skills that matched; the first is the one shown
 * at the top level. A two-way match (they offer what I want and want what I offer) is highlighted.
 */
export function MatchCard({ item, onRequest }: { item: MatchItem; onRequest: (item: MatchItem) => void }) {
  const { user } = item;
  const skills = item.matchedSkills.length > 0 ? item.matchedSkills : [{ skillId: item.skillId, description: item.description, category: item.category, isPrimary: false }];

  return (
    <li>
      <article
        className={cn(
          'rounded-xl border bg-surface p-4 shadow-card sm:p-5',
          item.isMutual ? 'border-sun-400 ring-1 ring-sun-400/60' : 'border-line',
        )}
      >
        <div className="flex items-start gap-4">
          <Avatar name={user.name} src={user.avatarUrl} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold">
                <Link to={`/app/users/${user.id}`} className="hover:underline">
                  {user.name}
                </Link>
              </h3>
              {item.isVerified && (
                <Badge tone="premium">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  عضو مميز / موثّق
                </Badge>
              )}
              {item.isMutual && (
                <Badge tone="warning">
                  <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                  تطابق من الجهتين
                </Badge>
              )}
            </div>

            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="المهارات المطابقة">
              {skills.map((s) => (
                <li key={s.skillId}>
                  <Badge tone="brand">{s.category.name}</Badge>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-ink">{skills[0].description}</p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted">
              <RatingStars value={item.ratingAverage} count={item.ratingCount} />
              <span>{SESSION_LABEL[user.sessionPreference]}</span>
              {user.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {user.location}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => onRequest(item)}>
                <HandHelping className="h-4 w-4" aria-hidden="true" />
                اطلب خدمة
              </Button>
              <Link to={`/app/users/${user.id}`} className={buttonStyles({ variant: 'outline', size: 'sm' })}>
                عرض الملف
              </Link>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
