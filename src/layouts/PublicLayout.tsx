import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { roleHome } from '@/auth/roleHome';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { buttonStyles } from '@/components/ui/Button';

const NAV = [
  { href: '#how', label: 'كيف تعمل' },
  { href: '#audiences', label: 'لمن المنصة' },
  { href: '#premium', label: 'العضوية' },
  { href: '#companies', label: 'الشركات' },
  { href: '#faq', label: 'الأسئلة الشائعة' },
];

function AuthButtons({ onClick }: { onClick?: () => void }) {
  const { user } = useAuth();
  if (user) {
    return (
      <Link to={roleHome(user.role)} onClick={onClick} className={buttonStyles({ size: 'md' })}>
        الدخول إلى حسابي
      </Link>
    );
  }
  return (
    <>
      <Link to="/login" onClick={onClick} className={buttonStyles({ variant: 'ghost', size: 'md' })}>
        تسجيل الدخول
      </Link>
      <Link to="/register" onClick={onClick} className={buttonStyles({ variant: 'primary', size: 'md' })}>
        إنشاء حساب
      </Link>
    </>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur">
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="مهارة بمهارة: الصفحة الرئيسية">
          <Logo variant="lockup" />
        </Link>

        <nav aria-label="أقسام الصفحة" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-surface-2 hover:text-ink-strong"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          <AuthButtons />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-surface-2"
          >
            {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-bg px-4 pb-5 pt-3 lg:hidden">
          <nav aria-label="أقسام الصفحة" className="flex flex-col">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 font-semibold text-ink hover:bg-surface-2"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <AuthButtons onClick={() => setOpen(false)} />
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo variant="full" className="w-40" />
          <p className="mt-4 max-w-xs text-sm text-muted">
            منصة يتبادل فيها الناس المهارات والخدمات بالساعات بدل المال.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold">المنصة</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-muted hover:text-ink-strong">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">حسابك</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/login" className="text-muted hover:text-ink-strong">
                تسجيل الدخول
              </Link>
            </li>
            <li>
              <Link to="/register" className="text-muted hover:text-ink-strong">
                إنشاء حساب فردي
              </Link>
            </li>
            <li>
              <Link to="/register-company" className="text-muted hover:text-ink-strong">
                تسجيل شركة
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted sm:px-6">
          مهارة بمهارة · بادر، تطور، تقدم. كل عمليات الدفع في هذه النسخة محاكاة، والساعات عملة داخلية لا تُصرف مالاً.
        </p>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-fg"
      >
        تخطَّ إلى المحتوى
      </a>
      <Header />
      <main id="content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
