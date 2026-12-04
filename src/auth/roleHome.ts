import type { Role } from '@/api/types';

const ROLE_HOME: Record<Role, string> = {
  USER: '/app',
  COMPANY: '/company',
  ADMIN: '/admin',
};

export function roleHome(role: Role): string {
  return ROLE_HOME[role];
}

/** True when `path` belongs to the area of `role` (so a saved redirect is safe to reuse). */
export function pathBelongsToRole(path: string, role: Role): boolean {
  const base = ROLE_HOME[role];
  return path === base || path.startsWith(`${base}/`);
}
