import config from '@payload-config';
import { getPayload } from 'payload';
import { islamicGivingPageContent } from '../data/islamicGivingPageSeedData';

const payload = await getPayload({ config });
const existingPage = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'islamic-giving' } },
  draft: true,
  limit: 1,
  overrideAccess: true,
});

if (existingPage.docs.length > 0) {
  const publicPage = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'islamic-giving' } },
    limit: 1,
    overrideAccess: false,
  });
  console.log(
    `A Page with slug "islamic-giving" already exists (status: ${existingPage.docs[0]._status || 'unknown'}; public count: ${publicPage.totalDocs}). It was left unchanged.`,
  );
} else {
  const page = await payload.create({
    collection: 'pages',
    data: {
      _status: 'published',
      title: 'Islamic Giving',
      slug: 'islamic-giving',
      content: islamicGivingPageContent,
      seo: {
        title: 'Islamic Giving | Aghosh UK',
        description: 'Explore ways to give Zakat, Sadaqah and other charitable gifts with Aghosh UK.',
      },
    },
    draft: false,
    overrideAccess: true,
  });

  console.log(`Created the published Islamic Giving Page (ID ${page.id}).`);
}

await payload.db.pool.end();
