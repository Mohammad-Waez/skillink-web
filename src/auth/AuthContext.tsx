import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/auth';
import { AUTH_EXPIRED_EVENT, tokenStore } from '@/api/tokenStore';
import type { Account, RegisterCompanyBody, RegisterCompanyResult, RegisterUserBody } from '@/api/types';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  user: Account | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<Account>;
  registerUser: (body: RegisterUserBody) => Promise<Account>;
  registerCompany: (body: RegisterCompanyBody) => Promise<RegisterCompanyResult>;
  logout: () => Promise<void>;
  /** Re-reads GET /auth/me, for example after a purchase changes the hours balance. */
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<Account | null>(null);
  const [status, setStatus] = useState<AuthStatus>(() => (tokenStore.hasSession() ? 'loading' : 'unauthenticated'));

  const endSession = useCallback(() => {
    tokenStore.clear();
    queryClient.clear();
    setUser(null);
    setStatus('unauthenticated');
  }, [queryClient]);

  // Restore the session on first load.
  useEffect(() => {
    if (!tokenStore.hasSession()) return;
    let cancelled = false;
    authApi
      .me()
      .then((me) => {
        if (cancelled) return;
        setUser(me);
        setStatus('authenticated');
      })
      .catch(() => {
        if (!cancelled) endSession();
      });
    return () => {
      cancelled = true;
    };
  }, [endSession]);

  // The Axios layer fires this when a refresh fails: clear state and let the route guards redirect to login.
  useEffect(() => {
    const onExpired = () => endSession();
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [endSession]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login({ email, password });
    tokenStore.set(result);
    setUser(result.user);
    setStatus('authenticated');
    return result.user;
  }, []);

  const registerUser = useCallback(async (body: RegisterUserBody) => {
    const result = await authApi.register(body);
    tokenStore.set(result);
    setUser(result.user);
    setStatus('authenticated');
    return result.user;
  }, []);

  // A company cannot sign in until the admin approves it, so no tokens are stored here.
  const registerCompany = useCallback((body: RegisterCompanyBody) => authApi.registerCompany(body), []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // The session is dropped locally even if the server call fails.
    }
    endSession();
  }, [endSession]);

  const refreshUser = useCallback(async () => {
    const me = await authApi.me();
    setUser(me);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, registerUser, registerCompany, logout, refreshUser }),
    [user, status, login, registerUser, registerCompany, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
