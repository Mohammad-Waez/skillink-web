import { Link, Outlet } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';

const POINTS = [
  'علّم ما تتقنه، فيتحول وقتك إلى رصيد ساعات.',
  'أنفق رصيدك عند من يملك ما تحتاجه.',
  'لا تأخذ المنصة شيئاً من التبادل الفردي.',
];

/** Split screen for login and register: form on the reading side, brand panel on the other. */
export function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <div className="flex flex-col px-5 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="مهارة بمهارة: الصفحة الرئيسية">
            <Logo variant="lockup" />
          </Link>
          <ThemeToggle />
        </div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <Outlet />
        </main>
      </div>

      <aside className="relative hidden overflow-hidden bg-navy-700 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        {/* Two gold discs echo the two gold dots in the logo. */}
        <span aria-hidden="true" className="absolute -top-10 end-16 h-28 w-28 rounded-full bg-sun-400 opacity-90" />
        <span aria-hidden="true" className="absolute -bottom-12 start-10 h-44 w-44 rounded-full bg-lagoon-300/25" />
        <span aria-hidden="true" className="absolute bottom-40 end-12 h-16 w-16 rounded-full bg-sun-400/90" />

        <div className="relative mt-16 w-fit rounded-2xl bg-white p-5 shadow-pop">
          <Logo variant="full" className="w-44" />
        </div>

        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold leading-snug text-white text-balance">
            مهارتك لها قيمة، وساعاتك عملة.
          </h2>
          <ul className="mt-6 space-y-3 text-navy-100">
            {POINTS.map((p) => (
              <li key={p} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-sun-400" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
