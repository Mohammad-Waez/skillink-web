import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { ApiError, apiErrorFromEnvelope, NETWORK_ERROR_MESSAGE } from './errors';
import { AUTH_EXPIRED_EVENT, tokenStore } from './tokenStore';
import type { Envelope, ErrorEnvelope, TokenPair } from './types';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Do not attach the access token and do not try to refresh on 401 (login, register, refresh). */
    skipAuth?: boolean;
    _retried?: boolean;
  }
}

const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api').replace(/\/+$/, '');

/** Server origin, used to resolve relative asset paths such as /uploads/avatars/x.png. */
const API_ORIGIN = BASE_URL.replace(/\/api$/, '');

export function assetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`;
}

export const http = axios.create({ baseURL: BASE_URL, timeout: 20_000 });

http.interceptors.request.use((config) => {
  if (!config.skipAuth) {
    const token = tokenStore.getAccess();
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

let refreshInFlight: Promise<string> | null = null;

/**
 * Single-flight refresh: however many requests hit a 401 at the same time, only one
 * POST /auth/refresh is sent. The refresh token rotates, so a second call would kill the session.
 */
export function refreshAccessToken(): Promise<string> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const refreshToken = tokenStore.getRefresh();
      if (!refreshToken) throw new Error('No refresh token');
      try {
        // A bare axios call: this request must not go through the interceptors below.
        const res = await axios.post<Envelope<TokenPair>>(
          `${BASE_URL}/auth/refresh`,
          { refreshToken },
          { timeout: 20_000 },
        );
        tokenStore.set(res.data.data);
        return res.data.data.accessToken;
      } catch (err) {
        tokenStore.clear();
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
        throw err;
      }
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

function toApiError(error: AxiosError<Partial<ErrorEnvelope>>): ApiError {
  if (error.response) {
    return apiErrorFromEnvelope(error.response.data ?? {}, error.response.status);
  }
  return new ApiError({ statusCode: 0, messages: [NETWORK_ERROR_MESSAGE] });
}

/**
 * A request made with responseType "blob" gets its error body as a Blob too.
 * Parse it back into the JSON error envelope so the normal error handling can read it.
 */
async function unwrapBlobError(error: AxiosError<Partial<ErrorEnvelope>>): Promise<void> {
  const response = error.response;
  if (!response || !(response.data instanceof Blob)) return;
  try {
    response.data = JSON.parse(await response.data.text()) as Partial<ErrorEnvelope>;
  } catch {
    response.data = {};
  }
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<Partial<ErrorEnvelope>>) => {
    await unwrapBlobError(error);
    const original = error.config as InternalAxiosRequestConfig | undefined;
    const unauthorized = error.response?.status === 401;

    if (!original || !unauthorized || original.skipAuth || original._retried || !tokenStore.getRefresh()) {
      throw toApiError(error);
    }
    original._retried = true;

    try {
      // If another request already refreshed the tokens, reuse them instead of refreshing again.
      const sent = String(original.headers.get('Authorization') ?? '');
      const current = tokenStore.getAccess();
      const accessToken =
        current && sent !== `Bearer ${current}` ? current : await refreshAccessToken();
      original.headers.set('Authorization', `Bearer ${accessToken}`);
      return await http(original);
    } catch (retryError) {
      if (retryError instanceof ApiError) throw retryError;
      if (axios.isAxiosError(retryError)) throw toApiError(retryError);
      throw toApiError(error);
    }
  },
);

/* Thin helpers that unwrap the { success, data } envelope. */

export async function get<T>(url: string, params?: object, config?: AxiosRequestConfig): Promise<T> {
  const res = await http.get<Envelope<T>>(url, { ...config, params: cleanParams(params) });
  return res.data.data;
}

export async function post<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const res = await http.post<Envelope<T>>(url, body, config);
  return res.data.data;
}

export async function patch<T>(url: string, body?: unknown, config?: AxiosRequestConfig): Promise<T> {
  const res = await http.patch<Envelope<T>>(url, body, config);
  return res.data.data;
}

export async function del<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await http.delete<Envelope<T>>(url, config);
  return res.data.data;
}

/** Drops undefined, null and empty-string params so optional filters never reach the URL. */
function cleanParams(params?: object): Record<string, unknown> | undefined {
  if (!params) return undefined;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') out[key] = value;
  }
  return out;
}

/**
 * Downloads a file endpoint (it returns the file itself, not the { success, data } envelope).
 * The Authorization header is attached by the interceptor, so a plain link would not work.
 * Failures arrive as JSON error blobs and are converted to an ApiError with readable messages.
 */
export async function downloadBlob(url: string): Promise<Blob> {
  const res = await http.get<Blob>(url, { responseType: 'blob', timeout: 60_000 });
  return res.data;
}
