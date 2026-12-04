import { Lock } from 'lucide-react';
import { cn } from '@/lib/cn';

export type TokenState = 'free' | 'reserved' | 'empty';

interface HourTokenProps {
  state: TokenState;
  size?: 'sm' | 'md';
  /** Play the pop-in animation (used when the state changes on screen). */
  animate?: boolean;
}

/** One hour, drawn as a gold disc like the two dots in the logo. Reserved hours are locked. */
export function HourToken({ state, size = 'md', animate = false }: HourTokenProps) {
  const dim = size === 'md' ? 'h-9 w-9' : 'h-6 w-6';
  if (state === 'empty') {
    return <span aria-hidden="true" className={cn('rounded-full border-2 border-dashed border-line', dim)} />;
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex items-center justify-center rounded-full',
        dim,
        animate && 'animate-token-in',
        state === 'free'
          ? 'bg-sun-400 shadow-[inset_0_-3px_0_rgb(190_130_5/0.35)]'
          : 'border-2 border-dashed border-sun-500 bg-sun-400/25 text-sun-600 dark:text-sun-300',
      )}
    >
      {state === 'reserved' && <Lock className={size === 'md' ? 'h-4 w-4' : 'h-3 w-3'} />}
    </span>
  );
}
