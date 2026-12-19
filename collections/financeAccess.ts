import type { Access, AccessArgs } from 'payload';

function hasRole(user: unknown, roles: string[]): boolean {
  return Boolean(
    user
      && typeof user === 'object'
      && 'role' in user
      && typeof user.role === 'string'
      && roles.includes(user.role),
  );
}

export const canManageFinance = ({ req }: AccessArgs): boolean =>
  hasRole(req.user, ['admin', 'finance']);

export const canManageMessages = ({ req }: AccessArgs): boolean =>
  hasRole(req.user, ['admin', 'editor']);
