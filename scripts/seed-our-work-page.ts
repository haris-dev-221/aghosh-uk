import config from '@payload-config';
import { getPayload } from 'payload';
import { ourWorkPageContent } from '../data/ourWorkPageSeedData';

const payload = await getPayload({ config });
const existingPage = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'our-work' } },
  draft: true,
  limit: 1,
  overrideAccess: true,
});

if (existingPage.docs.length > 0) {
  console.log(`A Page with slug "our-work" already exists (ID ${existingPage.docs[0].id}). It was left unchanged.`);
} else {
  const page = await payload.create({
    collection: 'pages',
    data: {
      _status: 'published',
      title: 'Our Work',
      slug: 'our-work',
      content: ourWorkPageContent,
      seo: {
        title: 'Our Work | Aghosh UK',
        description: 'Discover the programmes and community work supported by Aghosh UK.',
      },
    },
    draft: false,
    overrideAccess: true,
  });
  console.log(`Created the published Our Work Page (ID ${page.id}).`);
}

await payload.db.pool.end();
