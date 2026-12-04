import type { MatchParams, MatchSearchParams } from './types';

type Params = Record<string, unknown>;

/** TanStack Query keys, kept in one place so mutations can invalidate precisely. */
export const qk = {
  profile: ['profile', 'me'] as const,
  skills: ['skills', 'me'] as const,
  categories: ['categories'] as const,
  hours: ['hours', 'summary'] as const,
  hourTransactions: (page: number) => ['hours', 'transactions', page] as const,
  pending: ['pending'] as const,
  suggestions: (params: MatchParams) => ['matching', 'suggestions', params] as const,
  search: (params: MatchSearchParams) => ['matching', 'search', params] as const,
  publicProfile: (id: number | string) => ['users', id] as const,
  userRatings: (id: number | string, page: number) => ['ratings', 'user', id, page] as const,
  requestsList: (box: 'sent' | 'received', params: Params) => ['requests', 'list', box, params] as const,
  request: (id: number | string) => ['requests', 'detail', id] as const,
  agreementsList: (params: Params) => ['agreements', 'list', params] as const,
  agreement: (id: number | string) => ['agreements', 'detail', id] as const,
  disputesList: (params: Params) => ['disputes', 'list', params] as const,
  dispute: (id: number | string) => ['disputes', 'detail', id] as const,
  agreementRatings: (id: number | string) => ['ratings', 'agreement', id] as const,
  company: ['company', 'me'] as const,
  adminUsers: (params: Params) => ['admin', 'users', params] as const,
  adminCategories: ['admin', 'categories'] as const,
  adminCompanies: (params: Params) => ['admin', 'companies', params] as const,
  adminDisputes: (params: Params) => ['admin', 'disputes', params] as const,
  adminSettings: ['admin', 'settings'] as const,
  analytics: (name: string, ...rest: unknown[]) => ['analytics', name, ...rest] as const,
  prices: ['payments', 'prices'] as const,
  payments: (params: Params) => ['payments', 'list', params] as const,
};
