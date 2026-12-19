import { cache } from 'react';
import type { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import PageBuilder from '@/components/PageBuilder';
import { islamicGivingPageContent } from '@/data/islamicGivingPageSeedData';

export const dynamic = 'force-dynamic';

const getPublishedPage = cache(async () => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'islamic-giving' } },
    depth: 2,
    limit: 1,
    overrideAccess: false,
  });
  return docs[0] || null;
});

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPage();
  return {
    title: page?.seo?.title ? { absolute: page.seo.title } : page?.title || 'Islamic Giving',
    description: page?.seo?.description || 'Explore ways to give Zakat, Sadaqah and other charitable gifts with Aghosh UK.',
  };
}

export default async function IslamicGivingPage() {
  const page = await getPublishedPage();
  return <PageBuilder content={page?.content || islamicGivingPageContent} />;
}
