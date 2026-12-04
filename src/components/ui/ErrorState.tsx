import { RefreshCw, TriangleAlert } from 'lucide-react';
import { errorMessages } from '@/api/errors';
import { cn } from '@/lib/cn';
import { Button } from './Button';

interface ErrorStateProps {
  error?: unknown;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export function ErrorState({ error, title = 'تعذّر تحميل البيانات', onRetry, retrying, className }: ErrorStateProps) {
  const messages = error === undefined ? [] : errorMessages(error);
  return (
    <div role="alert" className={cn('flex flex-col items-center px-4 py-12 text-center', className)}>
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft text-danger">
        <TriangleAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="text-base font-bold">{title}</h3>
      {messages.map((m) => (
        <p key={m} className="mt-1 max-w-md text-sm text-muted">
          {m}
        </p>
      ))}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry} loading={retrying}>
          {!retrying && <RefreshCw className="h-4 w-4" aria-hidden="true" />}
          إعادة المحاولة
        </Button>
      )}
    </div>
  );
}
