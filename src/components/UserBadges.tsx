import { Award, BadgeCheck, ShieldCheck } from 'lucide-react';
import type { Badges } from '@/api/types';
import { Badge } from '@/components/ui/Badge';

/** Premium shows as "عضو مميز / موثّق". It is a membership perk, not identity verification. */
export function UserBadges({ badges }: { badges: Badges }) {
  if (!badges.verified && !badges.trusted && !badges.expert) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {badges.verified && (
        <Badge tone="premium">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          عضو مميز / موثّق
        </Badge>
      )}
      {badges.trusted && (
        <Badge tone="success">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          عضو موثوق
        </Badge>
      )}
      {badges.expert && (
        <Badge tone="brand">
          <Award className="h-3.5 w-3.5" aria-hidden="true" />
          خبير في المجتمع
        </Badge>
      )}
    </span>
  );
}
