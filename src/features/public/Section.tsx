import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SectionProps {
  id?: string;
  /** Alternate surface so neighbouring sections read as separate bands. */
  tone?: 'base' | 'surface';
  children: ReactNode;
  className?: string;
}

export function Section({ id, tone = 'base', children, className }: SectionProps) {
  return (
    <section id={id} className={cn(tone === 'surface' ? 'bg-surface' : 'bg-bg', 'py-16 sm:py-24', className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">{children}</div>
    </section>
  );
}

interface SectionHeadingProps {
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({ title, description, className }: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-lg text-muted">{description}</p>}
    </div>
  );
}
