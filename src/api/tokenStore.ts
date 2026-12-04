import type { TokenPair } from './types';

const ACCESS_KEY = 'skillink.accessToken';
const REFRESH_KEY = 'skillink.refreshToken';

/** Fired when the session can no longer be refreshed. The auth context listens for it. */
export const AUTH_EXPIRED_EVENT = 'skillink:auth-expired';

let accessToken: string | null = null;
let refreshToken: string | null = null;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode). Tokens then live in memory only.
  }
}

accessToken = read(ACCESS_KEY);
refreshToken = read(REFRESH_KEY);

export const tokenStore = {
  getAccess: (): string | null => accessToken,
  getRefresh: (): string | null => refreshToken,
  hasSession: (): boolean => refreshToken !== null || accessToken !== null,
  set(pair: TokenPair): void {
    accessToken = pair.accessToken;
    refreshToken = pair.refreshToken;
    write(ACCESS_KEY, accessToken);
    write(REFRESH_KEY, refreshToken);
  },
  clear(): void {
    accessToken = null;
    refreshToken = null;
    write(ACCESS_KEY, null);
    write(REFRESH_KEY, null);
  },
};
