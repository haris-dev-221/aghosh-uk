import type { MetadataRoute } from 'next';
import { site } from '@/data/site';
import { appeals } from '@/data/appeals';
import { posts } from '@/data/posts';
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['', '/appeals', '/donate', '/sponsor-an-orphan', '/blog', '/about', '/contact', ...appeals.map((a) => `/appeals/${a.slug}`), ...posts.map((p) => `/blog/${p.slug}`)];
  return paths.map((p) => ({ url: site.url + p }));
}
