import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { Role } from '@/api/types';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { useAuth } from './AuthContext';
import { pathBelongsToRole, roleHome } from './roleHome';

/** Only for signed-out visitors (login and register). Signed-in people go to their own area. */
export function GuestOnly() {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageSpinner />;
  if (status === 'authenticated' && user) {
    const from = (location.state as { from?: string } | null)?.from;
    const target = from && pathBelongsToRole(from, user.role) ? from : roleHome(user.role);
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}

/** Requires a signed-in account with the given role. A wrong role is sent to its own area. */
export function RequireRole({ role }: { role: Role }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageSpinner />;
  if (status !== 'authenticated' || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (user.role !== role) return <Navigate to={roleHome(user.role)} replace />;
  return <Outlet />;
}
