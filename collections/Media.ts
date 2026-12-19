import path from 'node:path';
import type { CollectionConfig } from 'payload';
import { administratorOnly, canManageContent } from './access';
import { enforceUploadSize } from '@/lib/uploadSizeGuard';

const mediaDirectory = path.resolve(process.cwd(), '.data', 'media');

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'altText', 'updatedAt'],
    group: 'Media and resources',
  },
  access: {
    admin: canManageContent,
    create: canManageContent,
    read: () => true,
    update: canManageContent,
    delete: administratorOnly,
  },
  hooks: {
    beforeOperation: [enforceUploadSize(4 * 1024 * 1024)],
  },
  upload: {
    staticDir: mediaDirectory,
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'],
    adminThumbnail: 'thumbnail',
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'card',
        width: 768,
        height: 576,
        formatOptions: { format: 'webp', options: { quality: 82 } },
      },
      {
        name: 'hero',
        width: 1600,
        height: 900,
        formatOptions: { format: 'webp', options: { quality: 84 } },
      },
    ],
  },
  fields: [
    {
      name: 'altText',
      type: 'text',
      label: 'Alternative text',
      required: true,
      admin: { description: 'Describe the image for visitors using screen readers.' },
    },
  ],
};
