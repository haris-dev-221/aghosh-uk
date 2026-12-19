import { cache } from 'react';
import type { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import PageBuilder from '@/components/PageBuilder';
import { ourWorkPageContent } from '@/data/ourWorkPageSeedData';

export const dynamic = 'force-dynamic';

const getPublishedPage = cache(async () => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'our-work' } },
    depth: 2,
    limit: 1,
    overrideAccess: false,
  });
  return docs[0] || null;
});

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage();
  return {
    title: page?.seo?.title ? { absolute: page.seo.title } : page?.title || 'Our Work',
    description: page?.seo?.description || 'Discover the programmes and community work supported by Aghosh UK.',
  };
}

export default async function OurWorkPage() {
  const page = await getPublishedPage();
  return <PageBuilder content={page?.content || ourWorkPageContent} />;
}
