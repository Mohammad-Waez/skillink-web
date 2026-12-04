import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

interface RatingStarsProps {
  /** Average from 0 to 5, or null when there are no ratings yet. */
  value: number | null;
  count?: number;
  size?: 'sm' | 'md';
  className?: string;
}

export function RatingStars({ value, count, size = 'sm', className }: RatingStarsProps) {
  const dim = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  if (value === null || count === 0) {
    return <span className={cn('text-sm text-muted', className)}>لا تقييمات بعد</span>;
  }
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 text-sm', className)}
      role="img"
      aria-label={`التقييم ${value.toFixed(1)} من 5${count !== undefined ? ` من ${count} تقييم` : ''}`}
    >
      <Star className={cn(dim, 'fill-sun-400 text-sun-400')} aria-hidden="true" />
      <span className="font-bold text-ink-strong">{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-muted">({count})</span>}
    </span>
  );
}
