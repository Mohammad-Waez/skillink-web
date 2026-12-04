import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RouteEffects } from '@/components/RouteEffects';
import { GuestOnly, RequireRole } from '@/auth/RouteGuards';
import { DashboardPage } from '@/features/app/DashboardPage';
import { MatchingPage } from '@/features/app/MatchingPage';
import { ProfilePage } from '@/features/app/ProfilePage';
import { PublicProfilePage } from '@/features/app/PublicProfilePage';
import { SkillsPage } from '@/features/app/SkillsPage';
import { AgreementDetailPage } from '@/features/app/agreements/AgreementDetailPage';
import { AgreementsPage } from '@/features/app/agreements/AgreementsPage';
import { DisputeDetailPage } from '@/features/app/disputes/DisputeDetailPage';
import { DisputesPage } from '@/features/app/disputes/DisputesPage';
import { HoursPage } from '@/features/app/money/HoursPage';
import { PaymentsPage } from '@/features/app/money/PaymentsPage';
import { RequestDetailPage } from '@/features/app/requests/RequestDetailPage';
import { RequestsPage } from '@/features/app/requests/RequestsPage';
import { CompanyOverviewPage } from '@/features/company/CompanyOverviewPage';
import { EmployeesPage } from '@/features/company/EmployeesPage';
import { AdminDisputeDetailPage } from '@/features/admin/AdminDisputeDetailPage';
import { AdminDisputesPage } from '@/features/admin/AdminDisputesPage';
import { CategoriesPage } from '@/features/admin/CategoriesPage';
import { CompaniesPage } from '@/features/admin/CompaniesPage';
import { SettingsPage } from '@/features/admin/SettingsPage';
import { UsersPage } from '@/features/admin/UsersPage';
import { Skeleton } from '@/components/ui/Skeleton';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterCompanyPage } from '@/features/auth/RegisterCompanyPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { NotFoundPage } from '@/features/NotFoundPage';
import { HomePage } from '@/features/public/HomePage';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { CompanyLayout } from '@/layouts/CompanyLayout';
import { PublicLayout } from '@/layouts/PublicLayout';

// Recharts is large, so the analytics page loads only when an admin opens it.
const AnalyticsPage = lazy(() =>
  import('@/features/admin/analytics/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })),
);

export function App() {
  return (
    <>
      <RouteEffects />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
        </Route>

        <Route element={<GuestOnly />}>
          <Route element={<AuthLayout />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="register-company" element={<RegisterCompanyPage />} />
          </Route>
        </Route>

        <Route path="app" element={<RequireRole role="USER" />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="matching" element={<MatchingPage />} />
            <Route path="skills" element={<SkillsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="users/:id" element={<PublicProfilePage />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="requests/:id" element={<RequestDetailPage />} />
            <Route path="agreements" element={<AgreementsPage />} />
            <Route path="agreements/:id" element={<AgreementDetailPage />} />
            <Route path="disputes" element={<DisputesPage />} />
            <Route path="disputes/:id" element={<DisputeDetailPage />} />
            <Route path="hours" element={<HoursPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="*" element={<NotFoundPage embedded />} />
          </Route>
        </Route>

        <Route path="company" element={<RequireRole role="COMPANY" />}>
          <Route element={<CompanyLayout />}>
            <Route index element={<CompanyOverviewPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="*" element={<NotFoundPage embedded />} />
          </Route>
        </Route>

        <Route path="admin" element={<RequireRole role="ADMIN" />}>
          <Route element={<AdminLayout />}>
            <Route
              index
              element={
                <Suspense fallback={<Skeleton className="h-96" />}>
                  <AnalyticsPage />
                </Suspense>
              }
            />
            <Route path="users" element={<UsersPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="companies" element={<CompaniesPage />} />
            <Route path="disputes" element={<AdminDisputesPage />} />
            <Route path="disputes/:id" element={<AdminDisputeDetailPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage embedded />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
