import Link from 'next/link';
import { cache } from 'react';
import type { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import PageBuilder from '@/components/PageBuilder';
import HeroBannerSlider, { type HeroBannerSlide } from '@/components/HeroBannerSlider';
import DonationWidget from '@/components/DonationWidget';
import StatsBand from '@/components/StatsBand';

export const dynamic = 'force-dynamic';

const getPublishedHomePage = cache(async () => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    depth: 2,
    limit: 1,
    overrideAccess: false,
  });
  return docs[0] || null;
});

const getHomePageSettings = cache(async () => {
  const payload = await getPayload({ config });
  return payload.findGlobal({ slug: 'home-page', depth: 1, overrideAccess: false });
});

function getMediaURL(media: unknown): string | undefined {
  if (media && typeof media === 'object' && 'url' in media && typeof media.url === 'string') {
    return media.url;
  }
  return undefined;
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedHomePage();
  if (!page) return {};

  const title = page.seo?.title || page.title;
  const description = page.seo?.description || undefined;
  const socialImage = getMediaURL(page.seo?.socialImage);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: socialImage ? [socialImage] : undefined,
    },
  };
}

export default async function Home() {
  const [page, homeSettings] = await Promise.all([
    getPublishedHomePage(),
    getHomePageSettings(),
  ]);
  const heroBanners: HeroBannerSlide[] = homeSettings.enableHeroSlider
    ? (homeSettings.heroBanners || [])
        .filter((banner) => banner.enabled)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .flatMap((banner) => {
          const imageURL = getMediaURL(banner.image);
          const videoURL = banner.videoURL?.trim() || undefined;
          if (!imageURL && !videoURL) return [];
          const imageAlt = banner.image && typeof banner.image === 'object' && 'altText' in banner.image
            && typeof banner.image.altText === 'string'
            ? banner.image.altText
            : '';
          const sideImageURL = getMediaURL(banner.sideImage);
          const sideImageAlt = banner.sideImage && typeof banner.sideImage === 'object'
            && 'altText' in banner.sideImage && typeof banner.sideImage.altText === 'string'
            ? banner.sideImage.altText
            : '';
          return [{
            eyebrow: banner.eyebrow,
            title: banner.title,
            description: banner.description,
            imageURL,
            imageAlt,
            videoURL,
            sideImageURL,
            sideImageAlt,
            link: banner.link,
            buttonText: banner.buttonText,
            order: banner.order,
          }];
        })
    : [];
  const donationPresetAmounts = (homeSettings.heroDonationAmounts || [])
    .map((option) => option.amount)
    .filter((amount): amount is number => typeof amount === 'number');

  return page
    ? <PageBuilder
        content={page.content}
        heroBanners={heroBanners}
        donationWidgetEnabled={Boolean(homeSettings.enableHeroDonationWidget)}
        donationPresetAmounts={donationPresetAmounts}
      />
    : <StaticHomepage
        heroBanners={heroBanners}
        donationWidgetEnabled={Boolean(homeSettings.enableHeroDonationWidget)}
        donationPresetAmounts={donationPresetAmounts}
      />;
}

const imageRoot = 'https://alkhidmat.org.uk/wp-content/uploads';

const appeals = [
  {
    title: 'Provide Clean Water',
    image: `${imageRoot}/2026/07/Home-Page-Images-01.jpg-scaled.webp`,
    description: 'Millions lack access to clean water in Pakistan. Fight water scarcity with our innovative clean water solutions.',
    href: '/appeals/clean-water',
  },
  {
    title: 'Gaza Emergency Appeal',
    image: `${imageRoot}/2026/07/Home-Page-Images-02-scaled.webp`,
    description: 'Provide urgently needed food packs, hot meals, clean water, healthcare and essentials to families in Gaza.',
    href: '/appeals/gaza-emergency-appeal',
  },
  {
    title: 'Sponsor an Orphan in Gaza',
    image: `${imageRoot}/2026/07/Home-Page-Images-03.jpg-1024x1024.webp`,
    description: 'Provide food, shelter, education, healthcare and trauma support to a child in Gaza.',
    href: '/appeals/orphan-care-gaza',
  },
  {
    title: 'Support Gaza Healthcare Families',
    image: `${imageRoot}/2026/07/Home-Page-Images-04.jpg-1024x1024.webp`,
    description: 'Honour the service of Gaza’s fallen healthcare workers by caring for their families.',
    href: '/appeals/restore-sight-uganda',
  },
  {
    title: 'Talented Medical Students',
    image: `${imageRoot}/2026/07/Home-Page-Images-05-300x300.webp`,
    description: 'Empower talented medical students to provide care, hope and lifesaving support.',
    href: '/appeals/gaza-emergency-appeal',
  },
  {
    title: 'Sponsor an Orphan in Pakistan',
    image: `${imageRoot}/2026/07/Home-Page-Images-06.jpg-1024x1024.webp`,
    description: 'Transform an orphan’s life through our family programme or at Aghosh Homes.',
    href: '/appeals/orphan-care-pakistan',
  },
  {
    title: 'Restore Sight in Uganda',
    image: `${imageRoot}/2026/07/Uganda-Home-Page-image-01.jpg-1024x1024.webp`,
    description: 'Help provide life-changing eye treatment and restore sight in Uganda.',
    href: '/appeals/healthcare-workers-families',
  },
  {
    title: 'Pakistan Flood Appeal',
    image: `${imageRoot}/2026/08/Gemini_Generated_Image_209rpt209rpt209r.webp`,
    description: 'Provide life-saving emergency relief and recovery support for flood-hit families.',
    href: '/appeals/pakistan-flood-appeal',
  },
];

const projects = [
  {
    title: 'Aghosh Homes',
    image: `${imageRoot}/2026/04/03-1.webp`,
    description: 'A safe home, education and care for children without guardians.',
  },
  {
    title: 'Diagnostic Center Mirpur',
    image: `${imageRoot}/2026/04/04-1.webp`,
    description: 'Affordable diagnostic and healthcare services for local communities.',
  },
  {
    title: 'Mobile Health Unit',
    image: `${imageRoot}/2026/04/01-1.webp`,
    description: 'Medical supplies and essential care delivered to people in need.',
  },
  {
    title: 'ICU Ambulance',
    image: `${imageRoot}/2026/04/02-1.webp`,
    description: 'Urgent medical support through fully equipped ICU ambulances.',
  },
  {
    title: 'Al Hurriya Health Clinic',
    image: `${imageRoot}/2025/10/Screenshot-2025-06-09-at-13.33.55-1-2048x1260-1.webp`,
    description: 'Essential medical aid and health services for people in need.',
  },
];

const stories = [
  {
    title: 'International Volunteers Day',
    image: `${imageRoot}/2026/10/Together-For-Orphan-Program-Mobile-banner-01-2.webp`,
    date: 'December 4, 2026',
    href: '/blog/international-volunteers-day',
  },
  {
    title: 'Together for Orphans: Join Aghosh UK & Alkhidmat',
    image: `${imageRoot}/2026/08/WhatsApp-Image-2026-08-11-at-5.34.11-PM.webp`,
    date: 'November 5, 2026',
    href: '/blog/together-for-orphans',
  },
  {
    title: 'The universal call to give',
    image: `${imageRoot}/2026/08/photo-1609599006353-e629aaabfeae.webp`,
    date: 'October 20, 2026',
    href: '/blog/giving-and-the-festival-of-lights',
  },
];

function StaticHomepage({
  heroBanners = [],
  donationWidgetEnabled = false,
  donationPresetAmounts = [],
}: {
  heroBanners?: HeroBannerSlide[];
  donationWidgetEnabled?: boolean;
  donationPresetAmounts?: number[];
}) {
  return (
    <>
      {heroBanners.length > 0 ? (
        <HeroBannerSlider
          slides={heroBanners}
          heading="GAZA WINTER EMERGENCY"
          campaignTitle="GAZA WINTER EMERGENCY"
          campaignKicker="AGHOSH UK PRESENTS"
          campaignDescription="Emergency winter support for families in Gaza."
          donationWidgetEnabled={donationWidgetEnabled}
          donationPresetAmounts={donationPresetAmounts}
        />
      ) : (
        <section className="hero hero--has-foreground">
          <div className="hero-image" aria-hidden="true">
            <img src={`${imageRoot}/2026/07/Home-Page-Images-02-scaled.webp`} alt="" />
          </div>
          <div className="w hero-inner">
            <div className="campaign-title" id="islamic">
              <span className="campaign-kicker">AGHOSH UK PRESENTS</span>
              <h1>GAZA WINTER EMERGENCY</h1>
              <p>Emergency winter support for families in Gaza.</p>
            </div>
            <div className="hero-foreground">
              {donationWidgetEnabled ? (
                <DonationWidget
                  compact
                  title="Donate Now"
                  showAppealSelector
                  cmsPresetAmounts={donationPresetAmounts}
                  hideDonationType
                  alwaysShowFrequencyOptions
                  submitLabel="Donate Now"
                />
              ) : (
                <img src={`${imageRoot}/2026/07/Home-Page-Images-01.jpg-scaled.webp`} alt="Humanitarian aid for families" />
              )}
            </div>
          </div>
        </section>
      )}

      <section className="intro-section">
        <div className="w intro-layout">
          <div className="intro-copy">
            <span className="eyebrow">Delivering Lasting Change</span>
            <h2>Impact of Aghosh UK – Alkhidmat Foundation</h2>
            <p>With your support, Aghosh UK – Alkhidmat Foundation delivered impactful humanitarian aid across Pakistan, Gaza, and beyond in 2025—reaching 24.64 million people with £71 million in support.</p>
            <p>In partnership with Alkhidmat Foundation Pakistan, we provided emergency food, clean water, healthcare and shelter to communities affected by the Pakistan floods and Gaza emergency.</p>
            <p>Our collective efforts powered 57 hospitals and medical centres, supported over 31,967 orphans, and equipped 1.2 million students with IT skills through the Bano Qabil initiative.</p>
            <p>Through seasonal care and sustainable water solutions, we continue our mission to uplift lives with compassion, transparency and lasting impact.</p>
            <Link className="btn" href="/about">Learn More</Link>
          </div>
          <img
            className="intro-image"
            src={`${imageRoot}/2026/04/Impact-flyer-A5-All-Images-For-Website-01-22-1024x943.webp`}
            alt="Aghosh UK humanitarian and healthcare work"
          />
        </div>
      </section>

      <section className="appeals-section">
        <div className="w">
          <div className="section-heading">
            <span className="eyebrow">Our Current Appeals</span>
            <h2>The Best Actions are Small and Consistent</h2>
            <p>Bring relief, support and hope to vulnerable communities in desperate need. Give your Zakat and Sadaqah today.</p>
          </div>
          <div className="appeal-grid">
            {appeals.map((appeal) => (
              <article className="appeal-card" key={appeal.title}>
                <img src={appeal.image} alt="" loading="lazy" />
                <div className="appeal-card-content">
                  <h3>{appeal.title}</h3>
                  <p>{appeal.description}</p>
                  <Link className="btn" href={appeal.href}>Donate Now</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="w split-layout">
          <div>
            <span className="eyebrow">More Than a Name</span>
            <h2>Who Are We?</h2>
            <p>Aghosh UK – Alkhidmat is a registered UK charity committed to delivering emergency humanitarian aid and tackling poverty in Pakistan, Gaza and beyond. We provide essential services—including shelter, clean water, healthcare, education, orphan support and disaster management.</p>
            <p>We are also the proud partner of Alkhidmat Foundation Pakistan—a non-political, non-governmental and non-profit organisation. Together, we aim to build a compassionate society where every individual can access life’s essentials and live with dignity.</p>
            <Link className="btn" href="/about">Learn More</Link>
          </div>
          <img src={`${imageRoot}/2026/02/WhatsApp-Image-2026-02-23-at-10.45.06-AM-1024x682.jpeg`} alt="Students at an Aghosh learning centre" loading="lazy" />
        </div>
      </section>

      <section className="projects-section">
        <div className="w">
          <div className="section-heading">
            <h2>State of the Art Projects</h2>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.title}>
                <img src={project.image} alt="" loading="lazy" />
                <div className="project-card-content">
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <Link className="btn" href="/about">Read More</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="volunteer-section">
        <div className="w split-layout volunteer-layout">
          <img src={`${imageRoot}/2026/07/617684795_17916215961257472_1848660985624881795_n.jpg-1024x576.webp`} alt="Aghosh UK volunteer spending time with children" loading="lazy" />
          <div>
            <h2>Become A Volunteer</h2>
            <p>Aghosh UK – Alkhidmat Volunteer Management Department fosters volunteer programmes, particularly among the youth of Britain. Through diverse activities, visits, training and campaigns, we aim to engage and empower the youth.</p>
            <p>We welcome young individuals to join us in serving humanity and building a compassionate society.</p>
            <p>Aghosh UK – Alkhidmat boasts 500+ registered volunteers and 50+ ambassadors, actively involved in diverse activities over the past five years.</p>
            <Link className="btn" href="/contact">Become a Volunteer</Link>
          </div>
        </div>
      </section>

      <StatsBand />

      <section className="partner-band">
        <img src={`${imageRoot}/2026/07/g-1-300x174-1-1.webp`} alt="Alkhidmat Foundation" loading="lazy" />
        <h2>Aghosh UK – Alkhidmat<br />A Proud Partner of Alkhidmat Foundation Pakistan</h2>
        <p>Alkhidmat Foundation is a leading charity and a household name in Pakistan. It is dedicated to providing humanitarian services, poverty alleviation, emergency disaster support and rehabilitation.</p>
      </section>

      <section className="stories-section">
        <div className="w">
          <div className="section-heading">
            <span className="eyebrow">News &amp; Media</span>
            <h2>Our Latest Blogs</h2>
            <p>Together, we can make a real impact in communities around the world. Help us bring hope and support.</p>
          </div>
          <div className="story-grid">
            {stories.map((story) => (
              <article className="story-card" key={story.title}>
                <Link href={story.href} aria-label={`Read ${story.title}`}>
                  <img src={story.image} alt="" loading="lazy" />
                </Link>
                <h3><Link href={story.href}>{story.title}</Link></h3>
                <time>{story.date}</time>
                <Link className="read-more" href={story.href}>Read More ›</Link>
              </article>
            ))}
          </div>
          <div className="load-more"><Link className="btn" href="/blog">Load More</Link></div>
        </div>
      </section>
    </>
  );
}
