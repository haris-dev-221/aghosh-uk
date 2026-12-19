const imageRoot = 'https://alkhidmat.org.uk/wp-content/uploads';

export type Appeal = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  presets: number[];
  image: string;
  imageAlt: string;
  allowMonthly?: boolean;
  donationTypes?: ('zakat' | 'sadaqah' | 'general')[];
};

export const appeals: Appeal[] = [
  {
    slug: 'orphan-care-pakistan',
    title: 'Orphan Care Pakistan',
    summary: 'Establishing secure residential environments, boarding facilities, and safe family-cluster homes to protect displaced orphans.',
    body: ['Sponsor an orphan through the Orphans with Family Programme or at Aghosh Homes. Your monthly gift covers food, schooling, healthcare and emotional support.'],
    presets: [30, 60, 360],
    image: `${imageRoot}/2026/07/Home-Page-Images-06.jpg-1024x1024.webp`,
    imageAlt: 'A child receiving care through the orphan support programme',
    allowMonthly: true,
  },
  {
    slug: 'pakistan-flood-appeal',
    title: 'Pakistan Floods Appeal',
    summary: 'Provide urgent food, shelter and emergency aid to families in Pakistan whose homes and lives have been hit by floods.',
    body: ['Floods have destroyed homes and livelihoods. We provide food, shelter and long-term rebuilding support.'],
    presets: [30, 50, 100],
    image: `${imageRoot}/2026/08/Gemini_Generated_Image_209rpt209rpt209r.webp`,
    imageAlt: 'Relief workers distributing aid to families affected by flooding',
  },
  {
    slug: 'aghosh-home-bagh',
    title: 'Aghosh Home Bagh',
    summary: 'Help complete a new hostel block at Aghosh Home Bagh in Azad Kashmir, giving 200 orphans a safe home, education and care.',
    body: ['Help complete a new hostel block at Aghosh Home Bagh in Azad Kashmir, giving 200 orphans a safe home, education and care.'],
    presets: [50, 100, 250],
    image: `${imageRoot}/2026/04/03-1.webp`,
    imageAlt: 'Aghosh Homes provides a safe place for children to live and learn',
  },
  {
    slug: 'orphan-care-gaza',
    title: 'Orphan Care Gaza',
    summary: 'Sponsor an orphan in Gaza and give a child facing unimaginable hardship food, shelter, education and hope.',
    body: ['Give a child in Gaza stability and care through regular support for essentials, education and trauma recovery.'],
    presets: [42, 84, 504],
    image: `${imageRoot}/2026/07/Home-Page-Images-03.jpg-1024x1024.webp`,
    imageAlt: 'A child receiving support through the Gaza orphan programme',
    allowMonthly: true,
  },
  {
    slug: 'clean-water',
    title: 'Clean Water',
    summary: 'Distributing water purification tablets, safe storage jerrycans, and mobile filtration units to prevent waterborne disease.',
    body: ['Clean water saves lives and frees children to attend school. Fund a hand pump, a well or a solar-powered water project.'],
    presets: [50, 150, 350],
    image: `${imageRoot}/2026/07/Home-Page-Images-01.jpg-scaled.webp`,
    imageAlt: 'A clean water project bringing safe water to a community',
  },
  {
    slug: 'talented-medical-students-gaza',
    title: 'Talented Medical Students Gaza',
    summary: 'Help Gaza’s talented medical students continue their training and become the doctors and healthcare heroes of tomorrow.',
    body: ['Help Gaza’s talented medical students continue their training and become the doctors and healthcare heroes of tomorrow.'],
    presets: [25, 50, 100],
    image: `${imageRoot}/2026/07/Home-Page-Images-05-300x300.webp`,
    imageAlt: 'Medical students preparing to serve their communities',
  },
  {
    slug: 'gaza-emergency-appeal',
    title: 'Gaza Emergency Appeal',
    summary: 'Send emergency food, clean water, shelter and medical aid to orphans and families struggling to survive in Gaza.',
    body: ['Families in Gaza urgently need food, clean water, shelter and medical care. Your gift helps our teams deliver aid where it is needed most.', 'A hot meal costs £4, a food pack £30 and a winter pack £85.'],
    presets: [4, 30, 85, 100],
    image: `${imageRoot}/2026/07/Home-Page-Images-02-scaled.webp`,
    imageAlt: 'Emergency relief in Gaza',
  },
  {
    slug: 'winter-relief-gaza',
    title: 'Winter Relief Gaza',
    summary: 'Help families in Gaza stay warm with winter clothing, blankets and essential support.',
    body: ['Your donation helps provide winter packs to families facing cold weather and displacement in Gaza.'],
    presets: [85],
    image: `${imageRoot}/2026/07/Home-Page-Images-02-scaled.webp`,
    imageAlt: 'Winter emergency relief for families in Gaza',
    allowMonthly: true,
    donationTypes: ['zakat', 'sadaqah', 'general'],
  },
  {
    slug: 'healthcare-workers-families',
    title: 'Supporting Bereaved Families of Healthcare Workers in Gaza',
    summary: 'Support widows and orphans of healthcare workers killed in Gaza with food, water, medicine and shelter. £100 a month supports one family.',
    body: ['Support widows and orphans of healthcare workers who gave their lives serving others.'],
    presets: [50, 100, 250],
    image: `${imageRoot}/2026/07/617684795_17916215961257472_1848660985624881795_n.jpg-1024x576.webp`,
    imageAlt: 'A family receiving humanitarian support',
  },
  {
    slug: 'restore-sight-uganda',
    title: 'Restore Sight in Uganda',
    summary: 'Fund modern cataract surgery equipment for Kibuli Muslim Hospital in Kampala, helping restore sight to 2,000 patients a year.',
    body: ['Fund the equipment needed to provide cataract treatment and restore sight for people in Uganda.'],
    presets: [25, 50, 100],
    image: `${imageRoot}/2026/07/Uganda-Home-Page-image-01.jpg-1024x1024.webp`,
    imageAlt: 'Healthcare workers supporting eye care services in Uganda',
  },
];

export const getAppeal = (slug: string) => appeals.find((appeal) => appeal.slug === slug);
