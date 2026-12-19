import { APIError, type Access, type CollectionConfig } from 'payload';
import { administratorOnly } from './access';
import { canManageFinance } from './financeAccess';
import { site } from '@/data/site';

function isCustomerUser(user: unknown): user is { collection: string; id: number | string } {
  return Boolean(
    user
      && typeof user === 'object'
      && 'collection' in user
      && user.collection === 'customers'
      && 'id' in user
      && (typeof user.id === 'number' || typeof user.id === 'string'),
  );
}

const customerReadAccess: Access = ({ req }) => {
  if (canManageFinance({ req })) return true;
  return isCustomerUser(req.user) ? { id: { equals: req.user.id } } : false;
};

function isStrongPassword(password: string): boolean {
  return password.length >= 14
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}

export const Customers: CollectionConfig = {
  slug: 'customers',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 15 * 60,
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
    forgotPassword: {
      expiration: 15 * 60 * 1000,
      minRequestInterval: 60 * 1000,
      generateEmailHTML: (args) => {
        const resetURL = `${site.url}/account#resetToken=${encodeURIComponent(args?.token || '')}`;
        return `<p>Reset your Aghosh UK account password:</p><p><a href="${resetURL}">Set a new password</a></p><p>If you did not request this, you can ignore this email.</p>`;
      },
      generateEmailSubject: () => 'Reset your Aghosh UK password',
    },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'updatedAt'],
    group: 'Finance',
  },
  access: {
    admin: ({ req }) => canManageFinance({ req }),
    create: () => false,
    read: customerReadAccess,
    update: ({ req }) => canManageFinance({ req }),
    delete: administratorOnly,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (typeof data?.email === 'string') data.email = data.email.trim().toLowerCase();
        if (typeof data?.password === 'string' && !isStrongPassword(data.password)) {
          throw new APIError(
            'Use at least 14 characters, including uppercase and lowercase letters, a number, and a symbol.',
            400,
          );
        }
        return data;
      },
    ],
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data;
        const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
        const donors = await req.payload.find({
          collection: 'donors',
          where: { email: { equals: email } },
          depth: 0,
          limit: 1,
          overrideAccess: true,
        });
        const donor = donors.docs[0];
        if (!donor) {
          throw new APIError('This email is not linked to an Aghosh UK donation.', 400);
        }
        return { ...data, email, name: donor.name, donor: donor.id };
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'donor',
      type: 'relationship',
      relationTo: 'donors',
      required: true,
      admin: { hidden: true, readOnly: true },
      access: {
        create: () => false,
        read: () => false,
        update: () => false,
      },
    },
  ],
};
