import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatHours, formatNumber } from '@/lib/format';
import { LEDGER_STAGES, type LedgerStage } from './content';
import { HourToken, type TokenState } from './HourToken';

const SLOTS = 4;
const STEP_MS = 3800;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function Person({
  name,
  skill,
  balance,
  stageIndex,
  highlight,
}: {
  name: string;
  skill: string;
  balance: { total: number; reserved: number };
  stageIndex: number;
  highlight: boolean;
}) {
  const available = balance.total - balance.reserved;
  const slots: TokenState[] = Array.from({ length: SLOTS }, (_, i) =>
    i < available ? 'free' : i < balance.total ? 'reserved' : 'empty',
  );
  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition-colors duration-500',
        highlight ? 'border-sun-400 bg-sun-50 dark:bg-warning-soft' : 'border-line bg-surface-2/60',
      )}
    >
      <p className="font-bold text-ink-strong">{name}</p>
      <p className="text-xs text-muted">{skill}</p>
      <div className="mt-4 flex gap-1.5" role="img" aria-label={`${name}: الكلي ${balance.total}، المحجوز ${balance.reserved}، المتاح ${available}`}>
        {slots.map((state, i) => (
          // The key includes the stage so a token that changes state replays its pop-in.
          <HourToken key={`${stageIndex}-${i}-${state}`} state={state} animate={state !== 'empty'} />
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        {[
          ['الكلي', balance.total],
          ['المحجوز', balance.reserved],
          ['المتاح', available],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="text-lg font-bold text-ink-strong">{formatNumber(Number(value))}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Transfer({ stage }: { stage: LedgerStage }) {
  // The page is RTL: Reem is on the right and Samer on the left.
  const Arrow = stage.transfer?.from === 'reem' ? ArrowLeft : ArrowRight;
  return (
    <div className="flex h-10 items-center justify-center" aria-hidden={!stage.transfer}>
      {stage.transfer ? (
        <span className="inline-flex animate-token-in items-center gap-1.5 rounded-full bg-sun-400 px-3 py-1 text-sm font-bold text-accent-fg">
          <Arrow className="h-4 w-4" aria-hidden="true" />
          {formatHours(stage.transfer.hours)}
          <span className="sr-only">
            {stage.transfer.from === 'reem' ? 'من ريم إلى سامر' : 'من سامر إلى ريم'}
          </span>
        </span>
      ) : null}
    </div>
  );
}

/**
 * The hero's moving piece: the Reem and Samer example played as gold tokens.
 * It advances by itself, pauses on hover or focus, and has a pause button and stage buttons.
 */
export function HoursLedger() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (!playing || hovering) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % LEDGER_STAGES.length), STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing, hovering]);

  const stage = LEDGER_STAGES[index];

  return (
    <div
      className="rounded-2xl border border-line bg-surface p-4 shadow-pop sm:p-6"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold">كيف تتحرك الساعات</h2>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'إيقاف التشغيل التلقائي' : 'تشغيل تلقائي'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink-strong"
        >
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <Person
          name="ريم"
          skill="تعلّم الإنجليزية"
          balance={stage.reem}
          stageIndex={index}
          highlight={stage.transfer?.from === 'samer'}
        />
        <Transfer stage={stage} />
        <Person
          name="سامر"
          skill="يصمّم الهويات البصرية"
          balance={stage.samer}
          stageIndex={index}
          highlight={stage.transfer?.from === 'reem'}
        />
      </div>

      <div className="mt-5 min-h-[4.5rem] border-t border-line pt-4">
        <p className="text-sm font-bold text-primary">{stage.label}</p>
        <p className="mt-1 text-sm text-ink">{stage.caption}</p>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2" role="group" aria-label="مراحل المثال">
        {LEDGER_STAGES.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setIndex(i);
              setPlaying(false);
            }}
            aria-label={`المرحلة ${i + 1}: ${s.label}`}
            aria-current={i === index ? 'step' : undefined}
            className="group flex h-8 w-8 items-center justify-center"
          >
            <span
              className={cn(
                'h-2.5 rounded-full transition-all duration-300',
                i === index ? 'w-7 bg-primary' : 'w-2.5 bg-line group-hover:bg-muted',
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
