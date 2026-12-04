import { get, patch, post } from './http';
import type {
  AdminCompany,
  AdminUser,
  AdminUsersParams,
  AnalyticsDistributions,
  AnalyticsOverview,
  Category,
  CategoryAnalytics,
  CompanyStatus,
  DecideDisputeBody,
  Dispute,
  DisputeStatus,
  Paginated,
  PlatformStats,
  RunTasksResult,
  Setting,
  StatusListParams,
  TimeseriesPoint,
} from './types';

type Id = number | string;

/** Endpoints for the ADMIN role. */
export const adminApi = {
  /* Users */
  listUsers: (params: AdminUsersParams = {}) => get<Paginated<AdminUser>>('/admin/users', params),
  disableUser: (id: Id) => post<AdminUser>(`/admin/users/${id}/disable`),
  enableUser: (id: Id) => post<AdminUser>(`/admin/users/${id}/enable`),

  /* Categories (this list includes hidden ones; there is no delete) */
  listAllCategories: () => get<Category[]>('/categories/all'),
  createCategory: (name: string) => post<Category>('/categories', { name }),
  updateCategory: (id: Id, body: { name?: string; isHidden?: boolean }) =>
    patch<Category>(`/categories/${id}`, body),

  /* Companies */
  listCompanies: (params: StatusListParams<CompanyStatus> = {}) =>
    get<Paginated<AdminCompany>>('/admin/companies', params),
  approveCompany: (id: Id) => post<AdminCompany>(`/admin/companies/${id}/approve`),
  rejectCompany: (id: Id) => post<AdminCompany>(`/admin/companies/${id}/reject`),

  /* Disputes (oldest first) */
  listDisputes: (params: StatusListParams<DisputeStatus> = {}) =>
    get<Paginated<Dispute>>('/admin/disputes', params),
  decideDispute: (id: Id, body: DecideDisputeBody) => post<Dispute>(`/admin/disputes/${id}/decide`, body),

  /* Settings */
  listSettings: () => get<Setting[]>('/admin/settings'),
  updateSetting: (key: string, value: string) =>
    patch<Setting>(`/admin/settings/${encodeURIComponent(key)}`, { value }),

  /* Stats and tasks */
  getStats: () => get<PlatformStats>('/admin/stats'),
  runTasks: () => post<RunTasksResult>('/admin/tasks/run'),

  /* Analytics (cached server-side for 60 seconds) */
  getAnalyticsOverview: () => get<AnalyticsOverview>('/admin/analytics/overview'),
  getAnalyticsTimeseries: (days: 7 | 30 | 90 | number = 30) =>
    get<TimeseriesPoint[]>('/admin/analytics/timeseries', { days }),
  getAnalyticsCategories: () => get<CategoryAnalytics[]>('/admin/analytics/categories'),
  getAnalyticsDistributions: () => get<AnalyticsDistributions>('/admin/analytics/distributions'),
};
