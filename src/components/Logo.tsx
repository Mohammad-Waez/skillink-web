import { cn } from '@/lib/cn';

type LogoSize = 'sm' | 'md' | 'lg' | 'xl';

const markSizes: Record<LogoSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-16 w-16',
  xl: 'h-28 w-28',
};

interface LogoProps {
  /**
   * mark: the S symbol on a white tile (reads on light and dark backgrounds).
   * lockup: symbol plus the Skillink name and the Arabic product name.
   * full: the complete logo with wordmark and tagline.
   */
  variant?: 'mark' | 'lockup' | 'full';
  size?: LogoSize;
  className?: string;
}

export function Logo({ variant = 'lockup', size = 'md', className }: LogoProps) {
  if (variant === 'full') {
    return (
      <img
        src="/logo.png"
        alt="Skillink مهارة بمهارة: بادر، تطور، تقدم"
        className={cn('h-auto select-none', className ?? 'w-44')}
        draggable={false}
      />
    );
  }

  const mark = (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl bg-white p-1 ring-1 ring-line',
        markSizes[size],
      )}
    >
      <img src="/logo-mark.png" alt={variant === 'mark' ? 'مهارة بمهارة' : ''} className="h-full w-full object-contain" draggable={false} />
    </span>
  );

  if (variant === 'mark') return <span className={className}>{mark}</span>;

  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      {mark}
      <span className="leading-tight">
        <span className="block text-lg font-bold tracking-wide text-ink-strong">Skillink</span>
        <span className="block text-xs font-medium text-muted">مهارة بمهارة</span>
      </span>
    </span>
  );
}
