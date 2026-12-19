import type { Navigation } from '@/payload-types';

const siteURL = process.env.NEXT_PUBLIC_SITE_URL?.trim();
if (!siteURL) {
  throw new Error('NEXT_PUBLIC_SITE_URL must be configured.');
}

export const site = {
  name: 'Aghosh UK', tagline: 'Alkhidmat Foundation', charityNo: '1178778',
  url: new URL(siteURL).origin,
  phones: ['0300 140 0028', '0161 526 3307'],
  addresses: ['254A Bury New Road, Whitefield, M45 8QN', '238 Highgate Rd, Sparkbrook, Birmingham B12 8EA'],
};
export const defaultHeaderMenu: NonNullable<Navigation['headerMenu']> = [
  { url: '/', label: 'Home' },
  {
    label: 'Orphan Care',
    url: '/sponsor-an-orphan',
    dropdownHeading: 'Orphan Care',
    dropdownDescription: 'Explore our orphan care programmes and find a way to make a lasting difference.',
    dropdownItemsHeading: 'Featured Orphan Programmes',
    dropdownItems: [
      { url: '/appeals/orphan-care-pakistan', label: 'Orphan Care Pakistan' },
      { url: '/appeals/orphan-care-gaza', label: 'Orphan Care Gaza' },
    ],
    dropdownSections: [
      {
        heading: 'More ways to help',
        links: [
          { url: '/sponsor-an-orphan', label: 'Sponsor an Orphan' },
          { url: '/appeals/aghosh-home-bagh', label: 'Aghosh Homes' },
        ],
      },
    ],
  },
  {
    label: 'Our Appeals',
    url: '/appeals',
    dropdownHeading: 'Our Appeals',
    dropdownDescription: 'Aghosh UK appeals bring hope and change. Your donations provide education, healthcare, disaster relief, and community support. Together, we uplift lives and build a brighter future.',
    dropdownItemsHeading: 'Featured Appeals',
    dropdownItems: [
      { url: '/appeals/gaza-emergency-appeal', label: 'Winter Relief' },
      { url: '/appeals/gaza-emergency-appeal', label: 'Gaza Emergency Appeal' },
      { url: '/appeals/clean-water', label: 'Clean Water' },
      { url: '/appeals/pakistan-flood-appeal', label: 'Pakistan Flood Appeal' },
      { url: '/appeals/healthcare-workers-families', label: 'Support Healthcare Workers Families' },
      { url: '/appeals/talented-medical-students-gaza', label: 'Talented Medical Students' },
      { url: '/appeals/aghosh-home-bagh', label: 'Aghosh Home Bagh' },
    ],
    dropdownSections: [
      {
        heading: 'Islamic Giving',
        links: [
          { url: '/islamic-giving#giving-zakat', label: 'Zakat' },
          { url: '/islamic-giving#giving-sadaqah', label: 'Sadaqah' },
          { url: '/islamic-giving#giving-fidya', label: 'Fidya' },
          { url: '/islamic-giving#giving-kaffarah', label: 'Kaffarah' },
          { url: '/islamic-giving#giving-fitrana', label: 'Fitrana' },
          { url: '/islamic-giving#giving-ramadan', label: 'Ramadan' },
          { url: '/islamic-giving#giving-qurbani', label: 'Qurbani' },
          { url: '/islamic-giving#giving-ashura', label: 'Ashura' },
        ],
      },
    ],
  },
  { url: '/islamic-giving', label: 'Islamic Giving' },
  { url: '/our-work', label: 'Our Work' },
  { url: '/blog', label: 'Media' },
  { url: '/contact', label: 'Get Involved' },
];
export const defaultFooterLinks: NonNullable<Navigation['footerLinks']> = [
  { label: 'Home', url: '/' },
  { label: 'About', url: '/about' },
  { label: 'Our Appeals', url: '/appeals' },
  { label: 'Our Work', url: '/our-work' },
  { label: 'Contact', url: '/contact' },
  { label: 'Privacy Policy', url: '/contact' },
];
export const stats = [
  ['34,113+', 'orphans sponsored'], ['1.2M+', 'young people trained in IT'], ['57', 'hospitals and medical centres'],
  ['314', 'ambulances'], ['73', 'child protection centres'], ['28,800', 'clean water projects'],
  ['371,261', 'Ramadan food packs'], ['39,800', 'winter packages'],
];
export const donationTypes = ['Sadaqah', 'Zakat', 'General charity'];
