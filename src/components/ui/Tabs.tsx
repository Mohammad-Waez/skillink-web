import { useRef, type KeyboardEvent } from 'react';
import { cn } from '@/lib/cn';

interface TabItem<T extends string> {
  value: T;
  label: string;
  /** Optional count shown as a small pill, for example pending items. */
  count?: number;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

/** Accessible tablist. Arrow keys follow the reading direction (RTL-aware). */
export function Tabs<T extends string>({ items, value, onChange, label, className }: TabsProps<T>) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const isRtl = document.documentElement.dir === 'rtl';
    const forward = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = isRtl ? 'ArrowRight' : 'ArrowLeft';
    const index = items.findIndex((i) => i.value === value);
    let next = -1;
    if (e.key === forward) next = (index + 1) % items.length;
    else if (e.key === backward) next = (index - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next === -1) return;
    e.preventDefault();
    const target = items[next];
    onChange(target.value);
    refs.current[target.value]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex gap-1 overflow-x-auto rounded-xl bg-surface-2 p-1', className)}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => {
              refs.current[item.value] = el;
            }}
            role="tab"
            type="button"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors',
              selected ? 'bg-surface text-primary shadow-card' : 'text-muted hover:text-ink-strong',
            )}
          >
            {item.label}
            {item.count !== undefined && item.count > 0 && (
              <span className="rounded-full bg-danger-solid px-1.5 text-xs font-bold leading-5 text-white">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
