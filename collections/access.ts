import type { Access, AccessArgs } from 'payload';

function hasContentRole(user: unknown): boolean {
  return Boolean(
    user
      && typeof user === 'object'
      && 'role' in user
      && (user.role === 'admin' || user.role === 'editor'),
  );
}

export const canManageContent = ({ req }: AccessArgs): boolean => hasContentRole(req.user);

export const publishedContentRead: Access = ({ req }) =>
  hasContentRole(req.user) || { _status: { equals: 'published' } };

export const publishedResourceRead: Access = ({ req }) =>
  hasContentRole(req.user) || { status: { equals: 'published' } };

export const administratorOnly = ({ req }: AccessArgs): boolean =>
  Boolean(req.user && typeof req.user === 'object' && 'role' in req.user && req.user.role === 'admin');
