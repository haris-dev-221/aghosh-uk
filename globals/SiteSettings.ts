import type { GlobalConfig } from 'payload';
import { canManageContent } from '../collections/access';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { group: 'Site management' },
  access: {
    read: () => true,
    update: canManageContent,
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Header logo',
      admin: {
        description: 'First logo in the navigation slider. If empty, the Aghosh UK text logo is shown.',
      },
    },
    {
      name: 'alternateLogo',
      type: 'upload',
      relationTo: 'media',
      label: 'Second header logo',
      admin: {
        description: 'The navigation alternates between both logos every 4 seconds; visitors can also swipe.',
      },
    },
    {
      name: 'charityNumber',
      type: 'text',
      label: 'Charity number',
      required: true,
      defaultValue: '1178778',
    },
    {
      name: 'addresses',
      type: 'array',
      label: 'Addresses',
      fields: [
        { name: 'label', type: 'text', label: 'Address type', required: true },
        { name: 'address', type: 'textarea', label: 'Address', required: true },
      ],
    },
    {
      name: 'phoneNumbers',
      type: 'array',
      label: 'Phone numbers',
      fields: [
        { name: 'label', type: 'text', label: 'Phone type' },
        { name: 'number', type: 'text', label: 'Phone number', required: true },
      ],
    },
    { name: 'email', type: 'email', label: 'Contact email' },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social links',
      fields: [
        { name: 'platform', type: 'text', label: 'Platform', required: true },
        { name: 'url', type: 'text', label: 'URL', required: true },
      ],
    },
    {
      name: 'defaultSEO',
      type: 'group',
      label: 'Default SEO',
      fields: [
        { name: 'title', type: 'text', label: 'Default SEO title' },
        { name: 'description', type: 'textarea', label: 'Default SEO description' },
        {
          name: 'socialImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Default social sharing image',
        },
      ],
    },
  ],
};
