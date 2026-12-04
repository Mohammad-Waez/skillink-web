import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/cn';

type Tone = 'danger' | 'success' | 'info' | 'warning';

const tones: Record<Tone, string> = {
  danger: 'border-danger/30 bg-danger-soft text-danger',
  success: 'border-success/30 bg-success-soft text-success',
  info: 'border-primary/25 bg-primary-soft text-primary',
  warning: 'border-warning/30 bg-warning-soft text-warning',
};

const icons: Record<Tone, typeof Info> = {
  danger: AlertCircle,
  success: CheckCircle2,
  info: Info,
  warning: AlertCircle,
};

interface AlertProps {
  tone?: Tone;
  title?: string;
  /** One message per entry; arrays from the server render as a list. */
  messages?: string[];
  children?: ReactNode;
  className?: string;
}

/** Inline message block. Errors use role="alert" so screen readers announce them. */
export function Alert({ tone = 'info', title, messages, children, className }: AlertProps) {
  const Icon = icons[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-lg border p-3.5 text-sm', tones[tone], className)}
    >
      <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <div className="min-w-0 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {messages && messages.length === 1 && <p>{messages[0]}</p>}
        {messages && messages.length > 1 && (
          <ul className="list-disc space-y-0.5 ps-5">
            {messages.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
        {children}
      </div>
    </div>
  );
}
