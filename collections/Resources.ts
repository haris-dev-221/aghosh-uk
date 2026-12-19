import path from 'node:path';
import type { CollectionConfig } from 'payload';
import { administratorOnly, canManageContent, publishedResourceRead } from './access';
import { enforceUploadSize } from '@/lib/uploadSizeGuard';

const resourcesDirectory = path.resolve(process.cwd(), '.data', 'resources');

export const Resources: CollectionConfig = {
  slug: 'resources',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'status', 'updatedAt'],
    group: 'Media and resources',
  },
  access: {
    admin: canManageContent,
    create: canManageContent,
    read: publishedResourceRead,
    update: canManageContent,
    delete: administratorOnly,
  },
  upload: {
    staticDir: resourcesDirectory,
    mimeTypes: ['application/pdf'],
  },
  hooks: {
    beforeOperation: [enforceUploadSize(10 * 1024 * 1024)],
  },
  fields: [
    { name: 'title', type: 'text', label: 'Title', required: true },
    {
      name: 'category',
      type: 'select',
      label: 'Category',
      required: true,
      options: [
        { label: 'Reports', value: 'reports' },
        { label: 'Islamic Calendar', value: 'islamic-calendar' },
        { label: 'Islamic Knowledge', value: 'islamic-knowledge' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
    },
    { name: 'description', type: 'textarea', label: 'Description' },
  ],
};
