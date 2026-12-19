import { APIError, type Access, type CollectionConfig } from 'payload';

type Role = 'admin' | 'editor' | 'finance' | 'viewer';

function hasRole(user: unknown, role: Role): boolean {
  return Boolean(user && typeof user === 'object' && 'role' in user && user.role === role);
}

const adminOnly: Access = ({ req }) => hasRole(req.user, 'admin');

function isStrongPassword(password: string): boolean {
  return password.length >= 14
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 15 * 60,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'role', 'updatedAt'],
    group: 'Administration',
  },
  access: {
    admin: ({ req }) => hasRole(req.user, 'admin'),
    create: adminOnly,
    read: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        const password = Object.getOwnPropertyDescriptor(data ?? {}, 'password')?.value;
        if (typeof password === 'string' && !isStrongPassword(password)) {
          throw new APIError(
            'Use at least 14 characters, including an uppercase letter, a lowercase letter, a number, and a symbol.',
            400,
          );
        }
        return data;
      },
    ],
    beforeChange: [
      ({ data, operation, req, context }) => {
        if (operation === 'create' && !req.user && context.bootstrapAdmin !== true) {
          throw new APIError('Create the initial administrator using the bootstrap command.', 403);
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'viewer',
      saveToJWT: true,
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Finance', value: 'finance' },
        { label: 'Viewer', value: 'viewer' },
      ],
      access: {
        update: ({ req }) => hasRole(req.user, 'admin'),
      },
    },
  ],
};
