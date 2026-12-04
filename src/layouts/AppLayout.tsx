import { Clock, CreditCard, Gavel, Handshake, Inbox, LayoutDashboard, Search, Sparkles, UserRound } from 'lucide-react';
import { PendingProvider, usePending } from '@/features/app/pending/PendingProvider';
import { DashboardShell, type NavItem } from './DashboardShell';

function AppShell() {
  const p = usePending().data;
  const total = p?.total ?? 0;

  // Sub-counts sit on the section they belong to; the total sits on the dashboard and the mobile menu button.
  const items: NavItem[] = [
    { to: '/app', label: 'الرئيسية', icon: LayoutDashboard, end: true, badge: total },
    { to: '/app/matching', label: 'المطابقة', icon: Search },
    {
      to: '/app/requests',
      label: 'الطلبات',
      icon: Inbox,
      badge: p ? p.receivedRequests.count + p.offersToDecide.count : 0,
    },
    {
      to: '/app/agreements',
      label: 'الاتفاقيات',
      icon: Handshake,
      badge: p ? p.toDeliver.count + p.toConfirm.count + p.overdueDeliveries.count + p.toRate.count : 0,
    },
    { to: '/app/disputes', label: 'الاعتراضات', icon: Gavel, badge: p?.disputesToReply.count ?? 0 },
    { to: '/app/hours', label: 'ساعاتي', icon: Clock },
    { to: '/app/payments', label: 'المدفوعات', icon: CreditCard },
    { to: '/app/skills', label: 'مهاراتي', icon: Sparkles },
    { to: '/app/profile', label: 'ملفي الشخصي', icon: UserRound },
  ];

  return <DashboardShell items={items} areaLabel="حسابي" homePath="/app" menuBadge={total} />;
}

export function AppLayout() {
  return (
    <PendingProvider>
      <AppShell />
    </PendingProvider>
  );
}
