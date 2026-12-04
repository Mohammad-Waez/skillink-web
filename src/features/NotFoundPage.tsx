import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { roleHome } from '@/auth/roleHome';
import { Logo } from '@/components/Logo';
import { buttonStyles } from '@/components/ui/Button';
import { useDocumentTitle } from '@/lib/useDocumentTitle';

export function NotFoundPage({ embedded = false }: { embedded?: boolean }) {
  useDocumentTitle('الصفحة غير موجودة');
  const { user } = useAuth();
  return (
    <div
      className={
        embedded
          ? 'flex flex-col items-center justify-center gap-5 px-6 py-20 text-center'
          : 'flex min-h-screen flex-col items-center justify-center gap-5 bg-bg px-6 text-center'
      }
    >
      <Logo variant="mark" size="lg" />
      <p className="text-6xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-bold">لم نجد هذه الصفحة</h1>
      <p className="max-w-md text-muted">ربما تغيّر الرابط أو كُتب بشكل خاطئ.</p>
      <Link to={user ? roleHome(user.role) : '/'} className={buttonStyles({ variant: 'primary' })}>
        {user ? 'العودة إلى حسابي' : 'العودة إلى الرئيسية'}
      </Link>
    </div>
  );
}
