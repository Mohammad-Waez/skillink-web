import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Logo } from '@/components/Logo';

export function Spinner({ className, label = 'جارٍ التحميل' }: { className?: string; label?: string }) {
  return (
    <span role="status" className="inline-flex">
      <Loader2 className={cn('h-5 w-5 animate-spin', className)} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function FullPageSpinner() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-bg">
      <Logo variant="mark" size="lg" />
      <Spinner className="h-6 w-6 text-primary" />
    </div>
  );
}
