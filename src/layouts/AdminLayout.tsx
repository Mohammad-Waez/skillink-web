import { BarChart3, Building2, Gavel, Settings, Tags, Users } from 'lucide-react';
import { DashboardShell, type NavItem } from './DashboardShell';

const items: NavItem[] = [
  { to: '/admin', label: 'التحليلات', icon: BarChart3, end: true },
  { to: '/admin/users', label: 'المستخدمون', icon: Users },
  { to: '/admin/categories', label: 'التصنيفات', icon: Tags },
  { to: '/admin/companies', label: 'الشركات', icon: Building2 },
  { to: '/admin/disputes', label: 'الاعتراضات', icon: Gavel },
  { to: '/admin/settings', label: 'الإعدادات', icon: Settings },
];

export function AdminLayout() {
  return <DashboardShell items={items} areaLabel="لوحة الإدارة" homePath="/admin" />;
}
