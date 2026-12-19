import type { Field } from 'payload';

export const seoFields: Field = {
  name: 'seo',
  type: 'group',
  label: 'Search engine settings',
  fields: [
    { name: 'title', type: 'text', label: 'SEO title' },
    { name: 'description', type: 'textarea', label: 'SEO description' },
    {
      name: 'socialImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Social sharing image',
    },
  ],
};
