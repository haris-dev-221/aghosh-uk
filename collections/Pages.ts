import type { CollectionConfig } from 'payload';
import { pageBlocks } from '../blocks/PageBlocks';
import { administratorOnly, canManageContent, publishedContentRead } from './access';
import { createSlugFromTitle } from './slug';
import { seoFields } from './seoFields';
import { site } from '../data/site';

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Content',
    description: 'Edit published site pages by their URL slug. The home page uses "home", the appeals page uses "appeals", and Islamic Giving uses "islamic-giving".',
    preview: (doc, { token }) => {
      if (typeof doc.slug !== 'string' || !token) return null;

      const previewURL = new URL(`/page-preview/${encodeURIComponent(doc.slug)}`, site.url);
      previewURL.hash = `previewToken=${encodeURIComponent(token)}`;
      return previewURL.toString();
    },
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
    {
      name: 'slug',
      type: 'text',
      label: 'URL slug (use home for the homepage)',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'content',
      type: 'blocks',
      label: 'Page content',
      blocks: pageBlocks,
      required: true,
    },
    seoFields,
  ],
};
