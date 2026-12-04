import { get, post } from './http';
import type {
  Account,
  AuthResult,
  RegisterCompanyBody,
  RegisterCompanyResult,
  RegisterUserBody,
  TokenPair,
} from './types';

export const authApi = {
  register: (body: RegisterUserBody) => post<AuthResult>('/auth/register', body, { skipAuth: true }),

  registerCompany: (body: RegisterCompanyBody) =>
    post<RegisterCompanyResult>('/auth/register-company', body, { skipAuth: true }),

  login: (body: { email: string; password: string }) =>
    post<AuthResult>('/auth/login', body, { skipAuth: true }),

  /** Rotating refresh. The interceptor uses refreshAccessToken() instead; this is for direct use only. */
  refresh: (refreshToken: string) =>
    post<TokenPair>('/auth/refresh', { refreshToken }, { skipAuth: true }),

  logout: () => post<{ message: string }>('/auth/logout'),

  me: () => get<Account>('/auth/me'),
};
