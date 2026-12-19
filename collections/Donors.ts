import type { CollectionConfig } from 'payload';
import { administratorOnly } from './access';
import { canManageFinance } from './financeAccess';

export const Donors: CollectionConfig = {
  slug: 'donors',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'phone', 'totalDonated', 'createdAt'],
    listSearchableFields: ['name', 'email', 'phone'],
    group: 'Finance',
  },
  access: {
    admin: canManageFinance,
    create: canManageFinance,
    read: canManageFinance,
    update: canManageFinance,
    delete: administratorOnly,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (typeof data?.email === 'string') {
          data.email = data.email.trim().toLowerCase();
        }
        return data;
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Full name', required: true },
    { name: 'email', type: 'email', label: 'Email', required: true, unique: true, index: true },
    { name: 'phone', type: 'text', label: 'Phone number' },
    { name: 'address', type: 'textarea', label: 'Address' },
    { name: 'postcode', type: 'text', label: 'Postcode' },
    {
      name: 'totalDonated',
      type: 'number',
      label: 'Total donated (£)',
      defaultValue: 0,
      min: 0,
      admin: { readOnly: true },
    },
  ],
};
