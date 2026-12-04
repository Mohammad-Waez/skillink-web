import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { errorMessages } from '@/api/errors';
import { cn } from '@/lib/cn';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  tone: ToastTone;
  messages: string[];
}

interface ToastApi {
  success: (message: string) => void;
  info: (message: string) => void;
  /** Accepts a message, a list of messages, or any thrown error (ApiError included). */
  error: (messageOrError: string | string[] | unknown) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const MAX_VISIBLE = 4;
const DURATION: Record<ToastTone, number> = { success: 4500, info: 6000, error: 8000 };

const styles: Record<ToastTone, string> = {
  success: 'border-success/40',
  info: 'border-primary/40',
  error: 'border-danger/40',
};
const iconStyles: Record<ToastTone, string> = {
  success: 'text-success',
  info: 'text-primary',
  error: 'text-danger',
};
const icons = { success: CheckCircle2, info: Info, error: AlertCircle };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, messages: string[]) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-(MAX_VISIBLE - 1)), { id, tone, messages }]);
      window.setTimeout(() => dismiss(id), DURATION[tone]);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push('success', [message]),
      info: (message) => push('info', [message]),
      error: (input) => {
        if (typeof input === 'string') push('error', [input]);
        else if (Array.isArray(input) && input.every((m) => typeof m === 'string')) push('error', input as string[]);
        else push('error', errorMessages(input));
      },
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-3 sm:top-5"
      >
        {toasts.map((t) => {
          const Icon = icons[t.tone];
          return (
            <div
              key={t.id}
              role={t.tone === 'error' ? 'alert' : 'status'}
              className={cn(
                'pointer-events-auto flex w-full max-w-md animate-toast-in items-start gap-3 rounded-xl border bg-surface p-3.5 shadow-pop',
                styles[t.tone],
              )}
            >
              <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconStyles[t.tone])} aria-hidden="true" />
              <div className="min-w-0 flex-1 space-y-0.5 text-sm text-ink-strong">
                {t.messages.map((m) => (
                  <p key={m}>{m}</p>
                ))}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="إغلاق التنبيه"
                className="-me-1 rounded-md p-1 text-muted hover:bg-surface-2 hover:text-ink-strong"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
