import config from '@payload-config';
import { getPayload } from 'payload';
import { appeals, type Appeal } from '../data/appeals';

const categories: Record<Appeal['slug'], 'gaza' | 'pakistan' | 'orphan-care' | 'islamic-giving' | 'our-work'> = {
  'orphan-care-pakistan': 'orphan-care',
  'pakistan-flood-appeal': 'pakistan',
  'aghosh-home-bagh': 'orphan-care',
  'orphan-care-gaza': 'gaza',
  'clean-water': 'islamic-giving',
  'talented-medical-students-gaza': 'gaza',
  'gaza-emergency-appeal': 'gaza',
  'winter-relief-gaza': 'gaza',
  'healthcare-workers-families': 'gaza',
  'restore-sight-uganda': 'our-work',
};

function donationOptionLabel(slug: string, amount: number): string {
  if (slug === 'winter-relief-gaza' || (slug === 'gaza-emergency-appeal' && amount === 85)) {
    return 'Winter pack';
  }
  if (slug === 'gaza-emergency-appeal' && amount === 4) return 'Hot meal';
  if (slug === 'gaza-emergency-appeal' && amount === 30) return 'Food pack';
  return 'Donation';
}

const payload = await getPayload({ config });

try {
  for (const [displayOrder, appeal] of appeals.entries()) {
    const existing = await payload.find({
      collection: 'appeals',
      where: { slug: { equals: appeal.slug } },
      draft: true,
      limit: 1,
      overrideAccess: true,
    });

    if (existing.docs.length > 0) {
      console.log(`Skipped existing appeal "${appeal.title}".`);
      continue;
    }

    const created = await payload.create({
      collection: 'appeals',
      data: {
        _status: 'published',
        title: appeal.title,
        slug: appeal.slug,
        category: categories[appeal.slug],
        shortDescription: appeal.summary,
        donationOptions: appeal.presets.map((amount) => ({
          amount,
          label: donationOptionLabel(appeal.slug, amount),
        })),
        allowCustomAmount: true,
        allowMonthly: appeal.allowMonthly ?? false,
        donationTypes: appeal.donationTypes ?? ['zakat', 'sadaqah', 'general'],
        featuredOnHome: false,
        displayOrder,
      },
      draft: false,
      overrideAccess: true,
    });

    console.log(`Published appeal "${appeal.title}" (ID ${created.id}).`);
  }
} finally {
  await payload.db.pool.end();
}
