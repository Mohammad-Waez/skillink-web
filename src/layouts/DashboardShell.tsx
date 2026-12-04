import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { Logo } from '@/components/Logo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Match the path exactly (needed for the area index route). */
  end?: boolean;
  /** Red badge, for example the pending-actions count. Hidden when 0 or undefined. */
  badge?: number;
}

interface DashboardShellProps {
  items: NavItem[];
  /** Short label under the logo, for example "حساب مستخدم". */
  areaLabel: string;
  homePath: string;
  /** Count shown on the mobile menu button. */
  menuBadge?: number;
}

function SidebarContent({
  items,
  areaLabel,
  homePath,
  onNavigate,
}: DashboardShellProps & { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-4 pt-5">
        <Link to={homePath} onClick={onNavigate} className="inline-block">
          <Logo variant="lockup" />
        </Link>
        <p className="mt-3 inline-block rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
          {areaLabel}
        </p>
      </div>

      <nav aria-label="القائمة الرئيسية" className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] font-semibold transition-colors',
                  isActive ? 'bg-primary text-primary-fg' : 'text-ink hover:bg-surface-2',
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className="min-w-6 rounded-full bg-danger-solid px-1.5 text-center text-xs font-bold leading-6 text-white"
                  aria-label={`${formatNumber(item.badge)} بانتظار إجراء`}
                >
                  {formatNumber(item.badge)}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-line p-3">
        {user && (
          <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2">
            <Avatar name={user.name} src={user.avatarUrl} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-strong">{user.name}</p>
              <p dir="ltr" className="truncate text-end text-xs text-muted">
                {user.email}
              </p>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={handleLogout} loading={loggingOut}>
            {!loggingOut && <LogOut className="h-4 w-4" aria-hidden="true" />}
            تسجيل الخروج
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

/** Responsive shell: fixed sidebar from lg, slide-in drawer below it. Shared by the three role layouts. */
export function DashboardShell(props: DashboardShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Close the drawer when the route changes.
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const menuButton = menuButtonRef.current;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', onKeyDown);
      menuButton?.focus();
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-fg"
      >
        تخطَّ إلى المحتوى
      </a>

      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-e border-line bg-surface lg:block">
        <SidebarContent {...props} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-2.5 backdrop-blur lg:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="فتح القائمة"
            aria-expanded={drawerOpen}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-surface-2"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
            {props.menuBadge !== undefined && props.menuBadge > 0 && (
              <span className="absolute -end-0.5 -top-0.5 min-w-5 rounded-full bg-danger-solid px-1 text-center text-[0.7rem] font-bold leading-5 text-white">
                {formatNumber(props.menuBadge)}
              </span>
            )}
          </button>
          <Link to={props.homePath} aria-label="الصفحة الرئيسية للحساب">
            <Logo variant="lockup" size="sm" />
          </Link>
          <ThemeToggle />
        </header>

        <main id="main" tabIndex={-1} className="flex-1 px-4 py-6 focus:outline-none sm:px-8 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-navy-900/55 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="القائمة"
            className="absolute inset-y-0 start-0 w-[min(20rem,85vw)] animate-drawer-in bg-surface shadow-pop"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="إغلاق القائمة"
              className="absolute end-3 top-4 rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-ink-strong"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SidebarContent {...props} onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
