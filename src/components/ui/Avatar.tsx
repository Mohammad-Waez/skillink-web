import { assetUrl } from '@/api/http';
import { cn } from '@/lib/cn';

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-16 w-16 text-xl' };

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
  const url = assetUrl(src);
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return url ? (
    <img src={url} alt="" className={cn('shrink-0 rounded-full object-cover', sizes[size], className)} />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary',
        sizes[size],
        className,
      )}
    >
      {initial}
    </span>
  );
}
