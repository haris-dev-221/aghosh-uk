import type { CollectionConfig } from 'payload';
import { administratorOnly } from './access';
import { canManageMessages } from './financeAccess';

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'status', 'createdAt'],
    listSearchableFields: ['name', 'email'],
    group: 'Communications',
  },
  access: {
    admin: canManageMessages,
    create: () => false,
    read: canManageMessages,
    update: canManageMessages,
    delete: administratorOnly,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    { name: 'email', type: 'email', label: 'Email', required: true, index: true },
    { name: 'message', type: 'textarea', label: 'Message', required: true },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Read', value: 'read' },
        { label: 'Done', value: 'done' },
      ],
      defaultValue: 'new',
      required: true,
      index: true,
    },
  ],
};
