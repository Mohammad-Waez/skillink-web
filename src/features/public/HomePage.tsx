import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  BookOpen,
  Building2,
  ChevronDown,
  Compass,
  GraduationCap,
  Laptop,
  PackageCheck,
  Rocket,
  Search,
  Send,
  Star,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { roleHome } from '@/auth/roleHome';
import { Logo } from '@/components/Logo';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { AUDIENCES, FAQ, HOW_STEPS, LEDGER_STAGES, STORY_STEPS } from './content';
import { HourToken } from './HourToken';
import { HoursLedger } from './HoursLedger';
import { Section, SectionHeading } from './Section';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

/* ------------------------------------------------------------------ Hero */

function Hero() {
  const { user } = useAuth();
  const rise = (delay: number) => ({ animationDelay: `${delay}ms` });

  return (
    <section className="relative overflow-hidden bg-bg">
      {/* Shapes borrowed from the logo: a sky crescent field and two gold dots. */}
      <span aria-hidden="true" className="absolute -start-32 top-24 h-[28rem] w-[28rem] rounded-full bg-lagoon-300/25 dark:bg-lagoon-300/10" />
      <span aria-hidden="true" className="absolute end-[46%] top-12 hidden h-7 w-7 rounded-full bg-sun-400 lg:block" />
      <span aria-hidden="true" className="absolute bottom-16 end-[8%] hidden h-5 w-5 rounded-full bg-sun-400 lg:block" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-28">
        <div>
          <p className="animate-rise-in inline-flex items-center gap-2 rounded-full bg-primary-soft py-1.5 pe-4 ps-1.5 text-sm font-semibold text-primary" style={rise(0)}>
            <Logo variant="mark" size="sm" className="shrink-0" />
            بادر، تطور، تقدم
          </p>

          <h1 className="mt-6 text-4xl font-bold leading-[1.25] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="animate-rise-in block" style={rise(80)}>
              علّم ما تتقنه.
            </span>
            <span className="animate-rise-in block" style={rise(180)}>
              تعلّم ما تحتاجه.
            </span>
            <span className="animate-rise-in block text-primary" style={rise(280)}>
              بالساعات لا بالمال.
            </span>
          </h1>

          <p className="animate-rise-in mt-6 max-w-xl text-lg text-ink sm:text-xl" style={rise(400)}>
            مهارة بمهارة منصة يتبادل فيها الناس المهارات والخدمات بالساعات. تعلّم الإنجليزية ساعتين فيصير لك رصيد ساعتين،
            تنفقه عند من يصمم لك شعاراً أو يعلّمك العزف.
          </p>

          <div className="animate-rise-in mt-9 flex flex-wrap gap-3" style={rise(500)}>
            {user ? (
              <Link to={roleHome(user.role)} className={buttonStyles({ size: 'lg' })}>
                الدخول إلى حسابي
              </Link>
            ) : (
              <>
                <Link to="/register" className={buttonStyles({ variant: 'accent', size: 'lg' })}>
                  ابدأ مجاناً
                </Link>
                <Link to="/login" className={buttonStyles({ variant: 'outline', size: 'lg' })}>
                  تسجيل الدخول
                </Link>
              </>
            )}
          </div>
          <p className="animate-rise-in mt-4 text-sm text-muted" style={rise(560)}>
            تبدأ بهدية ترحيبية من الساعات، والتبادل الفردي مجاني تماماً.
          </p>
        </div>

        <div className="animate-rise-in" style={rise(350)}>
          <HoursLedger />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- Problem and idea */

function ProblemIdea() {
  return (
    <Section id="idea" tone="surface">
      <SectionHeading title="كثيرون يملكون مهارة ووقتاً، ومالهم قليل" />
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface-2 p-7 sm:p-9">
          <h3 className="text-xl font-bold">المشكلة</h3>
          <p className="mt-3 text-lg text-ink">
            من يحتاج هوية بصرية أو دروس لغة يدفع مالاً. ومن يملك المهارة ولا يملك المال يبقى خارج السوق، رغم أن عنده ما
            يحتاجه غيره.
          </p>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-navy-700 p-7 text-white sm:p-9">
          <span aria-hidden="true" className="absolute -end-6 -top-6 h-24 w-24 rounded-full bg-sun-400" />
          <h3 className="relative text-xl font-bold text-white">الفكرة</h3>
          <p className="relative mt-3 text-lg text-navy-100">
            بدل أن تدفع لغيرك، أعطِ من مهارتك وخذ من مهارة غيرك. كل ساعة تقدمها تُسجَّل لك رصيداً تنفقه على أي مهارة
            تحتاجها.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 rounded-2xl border border-line p-6">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <HourToken state="free" />
            <HourToken state="free" />
          </div>
          <span className="font-semibold">ساعتان تدريس إنجليزي</span>
        </div>
        <span aria-hidden="true" className="text-2xl font-bold text-muted">
          =
        </span>
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <HourToken state="free" />
            <HourToken state="free" />
          </div>
          <span className="font-semibold">ساعتان تصميم شعار</span>
        </div>
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------- How it works */

const HOW_ICONS: LucideIcon[] = [UserRound, Search, Send, PackageCheck];

function HowItWorks() {
  return (
    <Section id="how">
      <SectionHeading title="كيف تعمل المنصة" description="أربع خطوات من التسجيل إلى استلام الخدمة." />
      <ol className="mt-12 grid gap-10 md:grid-cols-4 md:gap-8">
        {HOW_STEPS.map((step, i) => {
          const Icon = HOW_ICONS[i];
          return (
            <li key={step.title} className="relative">
              {i < HOW_STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute -end-8 start-14 top-6 hidden h-px bg-line md:block" />
              )}
              <div className="relative flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sun-400 text-lg font-bold text-accent-fg">
                  {formatNumber(i + 1)}
                </span>
                <Icon className="h-6 w-6 text-primary md:hidden" aria-hidden="true" />
              </div>
              <h3 className="mt-5 flex items-center gap-2 text-xl font-bold">
                {step.title}
                <Icon className="hidden h-5 w-5 text-primary md:block" aria-hidden="true" />
              </h3>
              <p className="mt-2 text-ink">{step.text}</p>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

/* ------------------------------------------------------------------ Pillars */

function Pillar({ title, text, className, children }: { title: string; text: string; className?: string; children: ReactNode }) {
  return (
    <article className={cn('flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-7', className)}>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-2 text-ink">{text}</p>
      <div className="mt-6 flex-1">{children}</div>
    </article>
  );
}

function Chip({ children, tone }: { children: ReactNode; tone: 'offer' | 'want' }) {
  return (
    <span
      className={cn(
        'rounded-full px-3 py-1 text-sm font-semibold',
        tone === 'offer' ? 'bg-primary-soft text-primary' : 'border border-dashed border-line text-ink',
      )}
    >
      {children}
    </span>
  );
}

function Pillars() {
  return (
    <Section id="pillars" tone="surface">
      <SectionHeading title="أربع ركائز يقوم عليها كل شيء" />
      <div className="mt-12 grid gap-5 lg:grid-cols-6">
        <Pillar className="lg:col-span-3" title="ملف المهارات" text="ما تتقنه وما تريد أن تتعلمه، تختاره من تصنيفات جاهزة وتصفه بسطرين.">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-16 text-sm text-muted">أقدّم</span>
              <Chip tone="offer">تعليم الإنجليزية</Chip>
              <Chip tone="offer">ترجمة</Chip>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-16 text-sm text-muted">أريد</span>
              <Chip tone="want">تصميم الهوية البصرية</Chip>
              <Chip tone="want">عزف العود</Chip>
            </div>
          </div>
        </Pillar>

        <Pillar
          className="lg:col-span-3 lg:row-span-2"
          title="بنك الساعات"
          text="كل ساعة تقدمها تُسجَّل لك رصيداً. لكل مستخدم ثلاثة أرقام، والساعات صحيحة دائماً ولا كسور فيها."
        >
          <div className="space-y-5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <HourToken state="free" />
              <HourToken state="free" />
              <HourToken state="free" />
              <HourToken state="reserved" />
              <HourToken state="reserved" />
            </div>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                ['الكلي', '5', 'كل ما تملكه'],
                ['المحجوز', '2', 'مجمّد في اتفاقية'],
                ['المتاح', '3', 'الكلي − المحجوز'],
              ].map(([label, value, hint]) => (
                <div key={label} className="rounded-xl bg-surface-2 px-2 py-4">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-3xl font-bold text-ink-strong">{value}</dd>
                  <dd className="mt-1 text-xs text-muted">{hint}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-muted">لا تقبل عرضاً يفوق رصيدك المتاح. وإن احتجت أكثر، تشتري ساعات.</p>
          </div>
        </Pillar>

        <Pillar className="lg:col-span-3" title="محرك المطابقة" text="يقترح شريكاً يملك ما تحتاجه ويحتاج ما تقدمه. الترتيب واضح ومعروف:">
          <ol className="space-y-2 text-sm">
            <li className="flex items-center gap-3 rounded-lg bg-sun-100 px-3 py-2 font-semibold text-accent-fg dark:bg-warning-soft dark:text-sun-300">
              <span className="font-bold">1</span> تطابق من الجهتين
            </li>
            <li className="flex items-center gap-3 rounded-lg bg-surface-2 px-3 py-2 font-semibold">
              <span className="font-bold">2</span> الأعضاء المميزون (مطابقة أسرع)
            </li>
            <li className="flex items-center gap-3 rounded-lg bg-surface-2 px-3 py-2 font-semibold">
              <span className="font-bold">3</span> الأعلى تقييماً
            </li>
          </ol>
        </Pillar>

        <Pillar
          className="lg:col-span-6"
          title="اتفاقية قصيرة وتقييم"
          text="كل تبادل له اتفاقية واضحة، ويُقيَّم بعد اكتماله. التقييم من 1 إلى 5 نجوم مرة واحدة لكل طرف."
        >
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <ul className="grid grid-cols-2 gap-3 text-sm">
              {['الخدمة المطلوبة', 'عدد الساعات', 'موعد التسليم', 'نوع الجلسة: أونلاين أو وجهاً لوجه'].map((t) => (
                <li key={t} className="rounded-lg border border-line px-3 py-2.5 font-semibold">
                  {t}
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-center gap-1 rounded-xl bg-surface-2 py-4" role="img" aria-label="5 نجوم">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="h-6 w-6 fill-sun-400 text-sun-400" aria-hidden="true" />
              ))}
            </div>
          </div>
        </Pillar>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- Audiences */

const AUDIENCE_ICONS: LucideIcon[] = [GraduationCap, Laptop, Rocket, BookOpen, Compass];

function Audiences() {
  return (
    <Section id="audiences">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <SectionHeading
          title="لمن هذه المنصة؟"
          description="لكل من يملك مهارة ووقتاً، ويحتاج مهارة عند غيره. وتخدم الشركات أيضاً، لتتبادل مهارات موظفيها."
          className="lg:sticky lg:top-28 lg:self-start"
        />
        <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {AUDIENCES.map((a, i) => {
            const Icon = AUDIENCE_ICONS[i];
            return (
              <li key={a.title} className="flex items-start gap-4 p-5 sm:p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{a.title}</h3>
                  <p className="mt-0.5 text-ink">{a.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ Worked example */

function balanceText(b: { total: number; reserved: number }): string {
  return b.reserved > 0 ? `${formatNumber(b.total)} (منها ${formatNumber(b.reserved)} محجوزة)` : formatNumber(b.total);
}

function WorkedExample() {
  return (
    <Section id="example" tone="surface">
      <SectionHeading
        title="قصة ريم وسامر"
        description="ريم تعلّم الإنجليزية وسامر مصمم. كل منهما يملك ما يحتاجه الآخر."
      />
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <ol className="space-y-5">
          {STORY_STEPS.map((text, i) => (
            <li key={text} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-fg">
                {formatNumber(i + 1)}
              </span>
              <p className="pt-0.5 text-ink">{text}</p>
            </li>
          ))}
        </ol>

        <div>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[30rem] border-collapse text-sm">
              <caption className="sr-only">رصيد ريم وسامر في كل مرحلة</caption>
              <thead>
                <tr className="bg-surface-2 text-start">
                  <th scope="col" className="px-4 py-3 text-start font-bold">
                    المرحلة
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">
                    رصيد ريم
                  </th>
                  <th scope="col" className="px-4 py-3 text-start font-bold">
                    رصيد سامر
                  </th>
                </tr>
              </thead>
              <tbody>
                {LEDGER_STAGES.map((stage) => (
                  <tr key={stage.label} className="border-t border-line">
                    <th scope="row" className="px-4 py-3.5 text-start font-semibold text-ink-strong">
                      {stage.label}
                    </th>
                    <td className="px-4 py-3.5 font-semibold tabular-nums">{balanceText(stage.reem)}</td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums">{balanceText(stage.samer)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted">
            الأرقام بالساعات. ساعتان هي قيمة الهدية الترحيبية الافتراضية، وتضبطها إدارة المنصة.
          </p>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ Premium */

function Premium() {
  const benefits = [
    'شارة «عضو مميز / موثّق» تظهر على ملفك وفي نتائج المطابقة.',
    'أفضلية في ترتيب المطابقة، فتصل إليك الطلبات أسرع.',
    'اشتراك شهري لمدة 30 يوماً بسعر ثابت تحدده الإدارة.',
    'إن جددت قبل الانتهاء، يمتد الاشتراك من تاريخ انتهائه الحالي.',
    'تنتهي المزايا تلقائياً بانتهاء المدة، ويمكنك التجديد متى شئت.',
  ];
  return (
    <Section id="premium">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <div>
          <SectionHeading title="العضوية المميزة" description="المنصة مجانية في الأساس. العضوية خيار مدفوع لمن يريد ظهوراً أسرع." />
          <ul className="mt-8 space-y-3.5">
            {benefits.map((b) => (
              <li key={b} className="flex gap-3">
                <BadgeCheck className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="text-ink">{b}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
            الشارة ليست تحققاً من الهوية، فالمنصة لا تتحقق من الهوية عند التسجيل. وكل عمليات الدفع في هذه النسخة محاكاة.
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-pop sm:p-8" aria-hidden="true">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-2xl font-bold text-primary">
              س
            </span>
            <div>
              <p className="flex flex-wrap items-center gap-2 text-xl font-bold text-ink-strong">
                سامر
                <Badge tone="premium">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  عضو مميز / موثّق
                </Badge>
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
                <Star className="h-4 w-4 fill-sun-400 text-sun-400" />
                4.8 · أونلاين
              </p>
            </div>
          </div>
          <p className="mt-5 text-ink">يقدّم: تصميم الهوية البصرية</p>
          <p className="mt-1 text-sm text-muted">يريد تعلّم: الإنجليزية</p>
          <div className="mt-5 inline-flex rounded-full bg-sun-100 px-3 py-1 text-sm font-semibold text-accent-fg dark:bg-warning-soft dark:text-sun-300">
            تطابق من الجهتين
          </div>
        </div>
      </div>
    </Section>
  );
}

/* ----------------------------------------------------------------- Companies */

function Companies() {
  const steps = [
    'تسجّل الشركة بحساب خاص وتنتظر موافقة مدير المنصة.',
    'بعد الموافقة تدفع ثمن الباقة (دفع محاكى) لمدة 30 يوماً.',
    'تضيف موظفيها بالبريد الإلكتروني، ويجب أن يكون الموظف مسجلاً في المنصة.',
    'يحصل الموظفون طوال مدة الباقة على مزايا العضوية المميزة وعدد ساعات شهري.',
    'تتابع الشركة قائمة موظفيها وحالة الباقة، وتزيل من تشاء. يحتفظ الموظف بما كسبه من ساعات ويفقد مزايا العضوية.',
  ];
  return (
    <Section id="companies" tone="surface">
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        <div>
          <SectionHeading title="باقات الشركات" description="تشترك الشركة في باقة، فيتبادل موظفوها المهارات داخل المنصة." />
          <ol className="mt-8 space-y-4">
            {steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sun-400 text-sm font-bold text-accent-fg">
                  {formatNumber(i + 1)}
                </span>
                <p className="pt-0.5 text-ink">{s}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative flex flex-col overflow-hidden rounded-2xl bg-navy-700 p-7 text-white sm:p-9">
          <span aria-hidden="true" className="absolute -start-8 -top-8 h-28 w-28 rounded-full bg-lagoon-300/25" />
          <Building2 className="relative h-9 w-9 text-sun-400" aria-hidden="true" />
          <h3 className="relative mt-5 text-xl font-bold text-white">ما تحصل عليه الشركة</h3>
          <ul className="relative mt-4 flex-1 space-y-3 text-navy-100">
            <li>باقة واحدة بسعر ثابت وحد أقصى لعدد الموظفين، تضبطهما الإدارة.</li>
            <li>رصيد ساعات شهري لكل موظف طوال مدة الباقة.</li>
            <li>الشركة لا تقدّم مهارات ولا تطلبها. موظفوها هم من يتبادلون.</li>
          </ul>
          <Link to="/register-company" className={buttonStyles({ variant: 'accent', size: 'lg', className: 'relative mt-8' })}>
            سجّل شركتك
          </Link>
        </div>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------------- FAQ */

function Faq() {
  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading title="أسئلة شائعة" className="lg:sticky lg:top-28 lg:self-start" />
        <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
          {FAQ.map((item) => (
            <details key={item.q} className="group p-5 sm:px-7">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-ink-strong [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 max-w-prose text-ink">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------------------------------------------------------------- Final CTA */

function FinalCta() {
  const { user } = useAuth();
  return (
    <section className="bg-bg pb-16 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-navy-700 px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <span aria-hidden="true" className="absolute -top-10 end-[12%] h-24 w-24 rounded-full bg-sun-400" />
          <span aria-hidden="true" className="absolute -bottom-10 start-[10%] h-40 w-40 rounded-full bg-lagoon-300/25" />
          <span aria-hidden="true" className="absolute bottom-10 end-[20%] hidden h-10 w-10 rounded-full bg-sun-400 sm:block" />
          <div className="relative mx-auto max-w-2xl">
            <Compass className="mx-auto h-9 w-9 text-sun-400" aria-hidden="true" />
            <h2 className="mt-5 text-3xl font-bold text-white text-balance sm:text-4xl">ابدأ برصيدك الأول من الساعات</h2>
            <p className="mt-4 text-lg text-navy-100">
              سجّل مجاناً، أضف مهارتك، وانظر من يحتاج ما تقدمه ويقدّم ما تحتاجه.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {user ? (
                <Link to={roleHome(user.role)} className={buttonStyles({ variant: 'accent', size: 'lg' })}>
                  الدخول إلى حسابي
                </Link>
              ) : (
                <>
                  <Link to="/register" className={buttonStyles({ variant: 'accent', size: 'lg' })}>
                    إنشاء حساب
                  </Link>
                  <Link
                    to="/login"
                    className={buttonStyles({
                      variant: 'ghost',
                      size: 'lg',
                      className: 'border border-white/40 text-white hover:bg-white/10',
                    })}
                  >
                    تسجيل الدخول
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  useDocumentTitle('تبادل المهارات بالساعات');
  return (
    <>
      <Hero />
      <ProblemIdea />
      <HowItWorks />
      <Pillars />
      <Audiences />
      <WorkedExample />
      <Premium />
      <Companies />
      <Faq />
      <FinalCta />
    </>
  );
}
