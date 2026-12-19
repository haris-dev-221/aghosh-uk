import { lexicalEditor } from '@payloadcms/richtext-lexical';
import type { CollectionConfig } from 'payload';
import { administratorOnly, canManageContent, publishedContentRead } from './access';
import { createSlugFromTitle } from './slug';
import { seoFields } from './seoFields';

export const Appeals: CollectionConfig = {
  slug: 'appeals',
  admin: {
    hidden: true,
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'featuredOnHome', 'displayOrder'],
    group: 'Content',
  },
  access: {
    admin: canManageContent,
    create: canManageContent,
    read: publishedContentRead,
    update: canManageContent,
    delete: administratorOnly,
  },
  versions: {
    drafts: true,
    maxPerDoc: 50,
  },
  hooks: {
    beforeValidate: [createSlugFromTitle],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Title', required: true },
    { name: 'slug', type: 'text', label: 'URL slug', required: true, unique: true, index: true },
    {
      name: 'category',
      type: 'select',
      label: 'Category',
      required: true,
      options: [
        { label: 'Gaza', value: 'gaza' },
        { label: 'Pakistan', value: 'pakistan' },
        { label: 'Orphan Care', value: 'orphan-care' },
        { label: 'Islamic Giving', value: 'islamic-giving' },
        { label: 'Our Work', value: 'our-work' },
      ],
    },
    { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Hero image' },
    { name: 'shortDescription', type: 'textarea', label: 'Short description', required: true },
    {
      name: 'fullDescription',
      type: 'richText',
      label: 'Full description',
      editor: lexicalEditor(),
    },
    {
      name: 'donationOptions',
      type: 'array',
      label: 'Donation options',
      fields: [
        { name: 'label', type: 'text', label: 'Donation label', required: true },
        { name: 'amount', type: 'number', label: 'Amount (£)', min: 1, required: true },
      ],
    },
    { name: 'allowCustomAmount', type: 'checkbox', label: 'Allow a custom amount', defaultValue: true },
    { name: 'allowMonthly', type: 'checkbox', label: 'Allow monthly donations', defaultValue: false },
    {
      name: 'donationTypes',
      type: 'select',
      label: 'Donation types',
      hasMany: true,
      options: [
        { label: 'Zakat', value: 'zakat' },
        { label: 'Sadaqah', value: 'sadaqah' },
        { label: 'General', value: 'general' },
      ],
      defaultValue: ['general'],
    },
    { name: 'featuredOnHome', type: 'checkbox', label: 'Feature on home page', defaultValue: false },
    { name: 'displayOrder', type: 'number', label: 'Display order', defaultValue: 0 },
    seoFields,
  ],
};
