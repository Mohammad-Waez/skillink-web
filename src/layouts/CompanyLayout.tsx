import { Building2, Users } from 'lucide-react';
import { DashboardShell, type NavItem } from './DashboardShell';

const items: NavItem[] = [
  { to: '/company', label: 'نظرة عامة', icon: Building2, end: true },
  { to: '/company/employees', label: 'الموظفون', icon: Users },
];

export function CompanyLayout() {
  return <DashboardShell items={items} areaLabel="حساب شركة" homePath="/company" />;
}
