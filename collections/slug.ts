import type { CollectionBeforeValidateHook } from 'payload';

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const createSlugFromTitle: CollectionBeforeValidateHook = ({ data }) => {
  if (!data || (typeof data.slug === 'string' && data.slug.trim())) return data;

  const title = typeof data.title === 'string' ? data.title : '';
  const slug = slugify(title);

  return slug ? { ...data, slug } : data;
};
