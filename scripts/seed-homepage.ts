import config from '@payload-config';
import { getPayload } from 'payload';
import { homepageContent } from '../data/homepageSeedData';

const payload = await getPayload({ config });
const existingHomePage = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'home' } },
  draft: true,
  limit: 1,
  overrideAccess: true,
});

if (existingHomePage.docs.length > 0) {
  const publicHomePage = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    overrideAccess: false,
  });
  console.log(
    `A Page with slug "home" already exists (status: ${existingHomePage.docs[0]._status || 'unknown'}; public count: ${publicHomePage.totalDocs}). It was left unchanged.`,
  );
} else {
  const page = await payload.create({
    collection: 'pages',
    data: {
      _status: 'published',
      title: 'Home',
      slug: 'home',
      content: homepageContent,
      seo: {
        title: 'Aghosh UK – Alkhidmat Foundation',
        description: 'UK registered charity supporting orphans and families in Gaza and Pakistan. Give your Zakat and Sadaqah today.',
      },
    },
    draft: false,
    overrideAccess: true,
  });

  console.log(`Created the published homepage Page (ID ${page.id}).`);
}

await payload.db.pool.end();
