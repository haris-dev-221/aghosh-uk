import type { Page } from '../payload-types';

const imageRoot = 'https://alkhidmat.org.uk/wp-content/uploads';

export const islamicGivingPageContent: Page['content'] = [
  {
    blockType: 'givingHero',
    heading: 'Islamic giving',
    body: 'Give with purpose. Explore Zakat, Sadaqah and other ways to support people in need through Aghosh UK.',
    imageURL: `${imageRoot}/2026/07/Home-Page-Images-06.jpg-1024x1024.webp`,
    imageAlt: 'A young person receiving support through a charitable programme',
  },
  {
    blockType: 'appealsBreadcrumb',
    currentPage: 'Islamic giving',
  },
  {
    blockType: 'cardGrid',
    style: 'giving-list',
    cards: [
      {
        title: 'Sadaqah',
        description: 'Give voluntary charity to help provide essential support for people and families facing hardship.',
        imageURL: `${imageRoot}/2026/08/photo-1609599006353-e629aaabfeae.webp`,
        imageAlt: 'A Quran representing charitable giving',
        linkText: 'View More',
        link: '/donate',
      },
      {
        title: 'Zakat',
        description: 'Fulfil your Zakat and help eligible people facing hardship through trusted charitable programmes.',
        imageURL: `${imageRoot}/2026/07/Home-Page-Images-05-300x300.webp`,
        imageAlt: 'A young person receiving educational support',
        linkText: 'View More',
        link: '/donate',
      },
      {
        title: 'Fidya',
        description: 'Support meal provision for people in need when making Fidya in keeping with your circumstances.',
        imageURL: `${imageRoot}/2026/07/Home-Page-Images-03.jpg-1024x1024.webp`,
        imageAlt: 'A child receiving support through a charitable programme',
        linkText: 'View More',
        link: '/donate',
      },
      {
        title: 'Kaffarah',
        description: 'Make a charitable contribution for Kaffarah and help provide food and care to people in need.',
        imageURL: `${imageRoot}/2026/07/Home-Page-Images-02-scaled.webp`,
        imageAlt: 'Emergency relief being provided to a family',
        linkText: 'View More',
        link: '/donate',
      },
      {
        title: 'Fitrana',
        description: 'Share your Fitrana before Eid and help families in need take part in the celebrations.',
        imageURL: `${imageRoot}/2026/07/Home-Page-Images-01.jpg-scaled.webp`,
        imageAlt: 'Clean water support for a community',
        linkText: 'View More',
        link: '/donate',
      },
      {
        title: 'Ramadan',
        description: 'Share the blessings of Ramadan with food and essential support for people facing hardship.',
        imageURL: `${imageRoot}/2026/08/photo-1609599006353-e629aaabfeae.webp`,
        imageAlt: 'A Quran representing the holy month of Ramadan',
        linkText: 'View More',
        link: '/donate',
      },
      {
        title: 'Qurbani',
        description: 'Give Qurbani and help deliver nourishing food to families who need support.',
        imageURL: `${imageRoot}/2026/04/03-1.webp`,
        imageAlt: 'A community support project',
        linkText: 'View More',
        link: '/donate',
      },
      {
        title: 'Ashura',
        description: 'Give in the spirit of compassion and help provide essential support to people in need.',
        imageURL: `${imageRoot}/2026/07/Home-Page-Images-06.jpg-1024x1024.webp`,
        imageAlt: 'A young person receiving support through a charitable programme',
        linkText: 'View More',
        link: '/donate',
      },
    ],
  },
];
