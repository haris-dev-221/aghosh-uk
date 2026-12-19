import { lexicalEditor } from '@payloadcms/richtext-lexical';
import type { CollectionConfig } from 'payload';
import { administratorOnly, canManageContent, publishedContentRead } from './access';
import { createSlugFromTitle } from './slug';
import { seoFields } from './seoFields';

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'type', 'author', 'publishedAt', '_status'],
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
      name: 'type',
      type: 'select',
      label: 'Post type',
      required: true,
      defaultValue: 'blog',
      options: [
        { label: 'Blog', value: 'blog' },
        { label: 'News', value: 'news' },
      ],
    },
    { name: 'author', type: 'text', label: 'Author', required: true },
    { name: 'featuredImage', type: 'upload', relationTo: 'media', label: 'Featured image' },
    { name: 'category', type: 'text', label: 'Category' },
    {
      name: 'content',
      type: 'richText',
      label: 'Post content',
      editor: lexicalEditor(),
      required: true,
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Publish date',
      required: true,
      defaultValue: () => new Date().toISOString(),
    },
    seoFields,
  ],
};
