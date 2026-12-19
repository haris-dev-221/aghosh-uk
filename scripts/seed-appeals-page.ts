import config from '@payload-config';
import { getPayload } from 'payload';
import { appealsPageContent } from '../data/appealsPageSeedData';

const payload = await getPayload({ config });
const existingAppealsPage = await payload.find({
  collection: 'pages',
  where: { slug: { equals: 'appeals' } },
  draft: true,
  limit: 1,
  overrideAccess: true,
});

if (existingAppealsPage.docs.length > 0) {
  const publicAppealsPage = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'appeals' } },
    limit: 1,
    overrideAccess: false,
  });
  console.log(
    `A Page with slug "appeals" already exists (status: ${existingAppealsPage.docs[0]._status || 'unknown'}; public count: ${publicAppealsPage.totalDocs}). It was left unchanged.`,
  );
} else {
  const page = await payload.create({
    collection: 'pages',
    data: {
      _status: 'published',
      title: 'Our Appeals',
      slug: 'appeals',
      content: appealsPageContent,
      seo: {
        title: 'Our Appeals | Aghosh UK',
        description: 'Explore Aghosh UK appeals and support communities with food, clean water, healthcare, education and orphan care.',
      },
    },
    draft: false,
    overrideAccess: true,
  });

  console.log(`Created the published Our Appeals Page (ID ${page.id}).`);
}

await payload.db.pool.end();
