import type { Page } from '../payload-types';

export const ourWorkPageContent: Page['content'] = [
  {
    blockType: 'ourWorkHero',
    heading: 'Our Work',
  },
  {
    blockType: 'appealsBreadcrumb',
    currentPage: 'Our Work',
  },
  {
    blockType: 'cardGrid',
    style: 'our-work',
    cards: [
      { title: 'Orphan Care', link: '/sponsor-an-orphan' },
      { title: 'Health Care Services', link: '/appeals/healthcare-workers-families' },
      { title: 'Clean Water Appeal', link: '/appeals/clean-water' },
      { title: 'Aghosh Homes', link: '/appeals/aghosh-home-bagh' },
      { title: 'Bano Qabil', link: '/our-work#bano-qabil' },
      { title: 'Disaster Management', link: '/appeals/pakistan-flood-appeal' },
      { title: 'Child Protection Center', link: '/our-work#child-protection' },
      { title: 'Community Services', link: '/our-work#community-services' },
      { title: 'Islamic Microfinance', link: '/islamic-giving' },
    ],
  },
];
