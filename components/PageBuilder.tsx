import Link from 'next/link';
import { RichText } from '@payloadcms/richtext-lexical/react';
import type { Page } from '@/payload-types';
import AppealsHeroIllustration from './AppealsHeroIllustration';
import DonationWidget from './DonationWidget';
import HeroBannerSlider, { type HeroBannerSlide } from './HeroBannerSlider';

type PageBlock = NonNullable<Page['content']>[number];

function getImageURL(image: unknown, fallback?: string | null): string | undefined {
  if (image && typeof image === 'object' && 'url' in image && typeof image.url === 'string') {
    return image.url;
  }
  return fallback || undefined;
}

function getImageAlt(image: unknown, fallback?: string | null): string {
  if (image && typeof image === 'object' && 'altText' in image && typeof image.altText === 'string') {
    return image.altText;
  }
  return fallback || '';
}

function getAnchorSlug(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function ActionLink({ text, href }: { text?: string | null; href?: string | null }) {
  if (!text || !href) return null;
  return <Link className="btn" href={href}>{text}</Link>;
}

function SectionHeading({
  eyebrow,
  heading,
  description,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  description?: string | null;
}) {
  return (
    <div className="section-heading">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      {heading && <h2>{heading}</h2>}
      {description && <p>{description}</p>}
    </div>
  );
}

function HeroBlock({
  block,
  heroBanners,
  donationWidgetEnabled,
  donationPresetAmounts,
}: {
  block: Extract<PageBlock, { blockType: 'hero' }>;
  heroBanners: HeroBannerSlide[];
  donationWidgetEnabled: boolean;
  donationPresetAmounts?: number[];
}) {
  const blockSlides: HeroBannerSlide[] = block.enableHeroSlider
    ? (block.heroSlides || [])
        .filter((slide) => slide.enabled !== false)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .flatMap((slide) => {
          const slideImageURL = getImageURL(slide.image, slide.imageURL);
          const videoURL = slide.videoURL?.trim() || undefined;
          if (!slideImageURL && !videoURL) return [];
          return [{
            eyebrow: slide.eyebrow,
            title: slide.title,
            description: slide.description,
            imageURL: slideImageURL,
            imageAlt: getImageAlt(slide.image, slide.imageAlt),
            videoURL,
            sideImageURL: getImageURL(slide.sideImage, slide.sideImageURL),
            sideImageAlt: getImageAlt(slide.sideImage, slide.sideImageAlt),
            link: slide.link,
            buttonText: slide.buttonText,
            order: slide.order,
          }];
        })
    : [];
  const slides = blockSlides.length > 0 ? blockSlides : heroBanners;

  const imageURL = getImageURL(block.image, block.imageURL);
  const videoURL = block.videoURL?.trim() || undefined;
  const sideImageURL = getImageURL(block.sideImage, block.sideImageURL);

  if (slides.length > 0) {
    return (
      <HeroBannerSlider
        slides={slides}
        heading={block.heading}
        campaignKicker={block.eyebrow}
        campaignDescription={block.body}
        buttonText={block.buttonText}
        buttonLink={block.buttonLink}
        donationWidgetEnabled={donationWidgetEnabled}
        donationPresetAmounts={donationPresetAmounts}
      />
    );
  }

  return (
    <section className={`hero${sideImageURL || donationWidgetEnabled ? ' hero--has-foreground' : ''}`}>
      <div className="hero-image" aria-hidden="true">
        {videoURL ? (
          <video autoPlay loop muted playsInline preload="metadata" poster={imageURL}>
            <source src={videoURL} />
          </video>
        ) : imageURL ? (
          <img src={imageURL} alt="" />
        ) : null}
      </div>
      <div className="w hero-inner">
        <div className="campaign-title">
          {block.eyebrow && <span className="campaign-kicker">{block.eyebrow}</span>}
          <h1>{block.heading}</h1>
          {block.body && <p>{block.body}</p>}
          <ActionLink text={block.buttonText || 'Donate Now'} href={block.buttonLink || '/donate'} />
        </div>
        {donationWidgetEnabled ? (
          <div className="hero-foreground">
            <DonationWidget
              compact
              title="Donate Now"
              showAppealSelector
              cmsPresetAmounts={donationPresetAmounts}
              hideDonationType
              alwaysShowFrequencyOptions
              submitLabel="Donate Now"
            />
          </div>
        ) : sideImageURL && (
          <div className="hero-foreground">
            <img src={sideImageURL} alt={getImageAlt(block.sideImage, block.sideImageAlt)} />
          </div>
        )}
      </div>
    </section>
  );
}

function AppealsHeroBlock({ block }: { block: Extract<PageBlock, { blockType: 'appealsHero' }> }) {
  const headingLines = block.heading.split(/\r?\n/);

  return (
    <section className="appeals-hero">
      <div className="w appeals-hero-inner">
        <div className="appeals-hero-copy">
          <h1>
            {headingLines.map((line, index) => (
              <span key={`${line}-${index}`}>{index > 0 && <br />}{line}</span>
            ))}
          </h1>
          <p>{block.body}</p>
          <ActionLink text={block.buttonText} href={block.buttonLink} />
        </div>
        <AppealsHeroIllustration />
      </div>
    </section>
  );
}

function AppealsBreadcrumbBlock({ currentPage }: { currentPage?: string | null }) {
  return (
    <nav className="appeals-breadcrumb" aria-label="Breadcrumb">
      <div className="w">
        <Link href="/">Home</Link><span>›</span><Link href="/donate">Donations</Link><span>›</span><span aria-current="page">{currentPage || 'Appeals'}</span>
      </div>
    </nav>
  );
}

function GivingHeroBlock({ block }: { block: Extract<PageBlock, { blockType: 'givingHero' }> }) {
  const imageURL = getImageURL(block.image, block.imageURL);

  return (
    <section className="giving-hero">
      <div className="w giving-hero-inner">
        <div className="giving-hero-copy">
          <h1>{block.heading}</h1>
          <p>{block.body}</p>
        </div>
        {imageURL && <img className="giving-hero-image" src={imageURL} alt={getImageAlt(block.image, block.imageAlt)} />}
      </div>
    </section>
  );
}

function OurWorkHeroBlock({ block }: { block: Extract<PageBlock, { blockType: 'ourWorkHero' }> }) {
  return (
    <section className="our-work-hero">
      <div className="w our-work-hero-content">
        <h1>{block.heading || 'Our Work'}</h1>
      </div>
    </section>
  );
}

function RichTextBlock({ block }: { block: Extract<PageBlock, { blockType: 'richText' }> }) {
  const imageURL = getImageURL(block.image, block.imageURL);
  const image = imageURL ? (
    <img
      className={block.sectionStyle === 'intro' ? 'intro-image' : undefined}
      src={imageURL}
      alt={getImageAlt(block.image, block.imageAlt)}
      loading="lazy"
    />
  ) : null;
  const copy = (
    <div className={block.sectionStyle === 'intro' ? 'intro-copy' : 'page-copy'}>
      {block.eyebrow && <span className="eyebrow">{block.eyebrow}</span>}
      {block.heading && <h2>{block.heading}</h2>}
      <div className="page-rich-text">
        <RichText data={block.content} disableContainer />
      </div>
      <ActionLink text={block.buttonText} href={block.buttonLink} />
    </div>
  );

  if (block.sectionStyle === 'intro') {
    return (
      <section className="intro-section">
        <div className="w intro-layout">{copy}{image}</div>
      </section>
    );
  }

  if (block.sectionStyle === 'about' || block.sectionStyle === 'volunteer') {
    const sectionClass = block.sectionStyle === 'about' ? 'about-section' : 'volunteer-section';
    const imageClass = block.sectionStyle === 'volunteer' ? 'w split-layout volunteer-layout' : 'w split-layout';
    const children = block.imageFirst ? <>{image}{copy}</> : <>{copy}{image}</>;

    return (
      <section className={sectionClass}>
        <div className={imageClass}>{children}</div>
      </section>
    );
  }

  return (
    <section className="sec">
      <div className="w">
        {block.eyebrow && <span className="eyebrow">{block.eyebrow}</span>}
        {block.heading && <h2>{block.heading}</h2>}
        <div className="page-rich-text prose"><RichText data={block.content} disableContainer /></div>
        <ActionLink text={block.buttonText} href={block.buttonLink} />
      </div>
    </section>
  );
}

function CardGridBlock({ block }: { block: Extract<PageBlock, { blockType: 'cardGrid' }> }) {
  const cards = block.cards || [];
  const heading = (
    <SectionHeading eyebrow={block.eyebrow} heading={block.heading} description={block.description} />
  );

  if (block.style === 'our-work') {
    return (
      <section className="our-work-section">
        <div className="w">
          <div className="our-work-grid">
            {cards.map((card, index) => {
              const imageURL = getImageURL(card.image, card.imageURL);
              return (
                <article
                  className={`our-work-card our-work-card-${index % 9}`}
                  key={card.id || `${card.title}-${index}`}
                >
                  {card.link ? (
                    <Link href={card.link} aria-label={`View ${card.title}`}>
                      {imageURL && <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} />}
                      <span className="our-work-card-icon" aria-hidden="true">
                        {['♧', '✚', '◉', '⌂', '⛩', '⚠', '♙', '♢', '☪'][index % 9]}
                      </span>
                      <h2>{card.title}</h2>
                    </Link>
                  ) : (
                    <>
                      {imageURL && <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} />}
                      <span className="our-work-card-icon" aria-hidden="true">
                        {['♧', '✚', '◉', '⌂', '⛩', '⚠', '♙', '♢', '☪'][index % 9]}
                      </span>
                      <h2>{card.title}</h2>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (block.style === 'appeals') {
    return (
      <section className="appeals-section">
        <div className="w">
          {heading}
          <div className="appeal-grid">
            {cards.map((card, index) => {
              const imageURL = getImageURL(card.image, card.imageURL);
              return (
                <article className="appeal-card" key={card.id || `${card.title}-${index}`}>
                  {imageURL && <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} loading="lazy" />}
                  <div className="appeal-card-content">
                    <h3>{card.title}</h3>
                    {card.description && <p>{card.description}</p>}
                    <ActionLink text={card.linkText || 'Donate Now'} href={card.link} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (block.style === 'appeals-list') {
    return (
      <section className="appeals-list-section">
        <div className="w">
          {heading}
          <div className="appeals-list">
            {cards.map((card, index) => {
              const imageURL = getImageURL(card.image, card.imageURL);
              return (
                <article className="appeals-list-card" key={card.id || `${card.title}-${index}`}>
                  <div className="appeals-list-copy">
                    <h2>{card.title}</h2>
                    {card.description && <p>{card.description}</p>}
                    <ActionLink text={card.linkText || 'View More'} href={card.link} />
                  </div>
                  {imageURL && <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} loading="lazy" />}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (block.style === 'giving-list') {
    return (
      <section className="giving-list-section">
        <div className="w">
          {(block.eyebrow || block.heading || block.description) && heading}
          <div className="giving-list">
            {cards.map((card, index) => {
              const imageURL = getImageURL(card.image, card.imageURL);
              return (
                <article
                  className="giving-list-card"
                  id={`giving-${getAnchorSlug(card.title)}`}
                  key={card.id || `${card.title}-${index}`}
                >
                  <div className="giving-list-copy">
                    <h2>{card.title}</h2>
                    {card.description && <p>{card.description}</p>}
                    <ActionLink text={card.linkText || 'View More'} href={card.link || '/donate'} />
                  </div>
                  {imageURL && <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} loading="lazy" />}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (block.style === 'projects') {
    return (
      <section className="projects-section">
        <div className="w">
          {heading}
          <div className="project-grid">
            {cards.map((card, index) => {
              const imageURL = getImageURL(card.image, card.imageURL);
              return (
                <article className="project-card" key={card.id || `${card.title}-${index}`}>
                  {imageURL && <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} loading="lazy" />}
                  <div className="project-card-content">
                    <h3>{card.title}</h3>
                    {card.description && <p>{card.description}</p>}
                    <ActionLink text={card.linkText || 'Read More'} href={card.link || '/about'} />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  if (block.style === 'stories') {
    return (
      <section className="stories-section">
        <div className="w">
          {heading}
          <div className="story-grid">
            {cards.map((card, index) => {
              const imageURL = getImageURL(card.image, card.imageURL);
              return (
                <article className="story-card" key={card.id || `${card.title}-${index}`}>
                  {imageURL && (
                    <Link href={card.link || '/blog'} aria-label={`Read ${card.title}`}>
                      <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} loading="lazy" />
                    </Link>
                  )}
                  <h3>
                    <Link href={card.link || '/blog'}>{card.title}</Link>
                  </h3>
                  {card.date && <time>{card.date}</time>}
                  <Link className="read-more" href={card.link || '/blog'}>{card.linkText || 'Read More ›'}</Link>
                </article>
              );
            })}
          </div>
          <div className="load-more"><Link className="btn" href="/blog">Load More</Link></div>
        </div>
      </section>
    );
  }

  return (
    <section className="sec">
      <div className="w">
        {heading}
        <div className="grid">
          {cards.map((card, index) => {
            const imageURL = getImageURL(card.image, card.imageURL);
            return (
              <article className="card" key={card.id || `${card.title}-${index}`}>
                {imageURL && <img src={imageURL} alt={getImageAlt(card.image, card.imageAlt)} loading="lazy" />}
                <h3>{card.title}</h3>
                {card.description && <p>{card.description}</p>}
                <ActionLink text={card.linkText} href={card.link} />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function StatsBlock({ block }: { block: Extract<PageBlock, { blockType: 'stats' }> }) {
  return (
    <section className="impact-stats">
      <div className="w">
        <SectionHeading eyebrow={block.eyebrow} heading={block.heading} description={block.description} />
        <div className="impact-grid">
          {(block.stats || []).map((stat, index) => {
            const imageURL = getImageURL(stat.image, stat.imageURL);
            return (
              <article className="impact-item" key={stat.id || `${stat.label}-${index}`}>
                {imageURL && <img src={imageURL} alt="" loading="lazy" />}
                <strong>{stat.number}</strong>
                <span>{stat.label}</span>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PageBlockView({
  block,
  heroBanners,
  donationWidgetEnabled,
  donationPresetAmounts,
}: {
  block: PageBlock;
  heroBanners: HeroBannerSlide[];
  donationWidgetEnabled: boolean;
  donationPresetAmounts?: number[];
}) {
  switch (block.blockType) {
    case 'hero':
      return (
        <HeroBlock
          block={block}
          heroBanners={heroBanners}
          donationWidgetEnabled={donationWidgetEnabled}
          donationPresetAmounts={donationPresetAmounts}
        />
      );
    case 'appealsHero':
      return <AppealsHeroBlock block={block} />;
    case 'appealsBreadcrumb':
      return <AppealsBreadcrumbBlock currentPage={block.currentPage} />;
    case 'givingHero':
      return <GivingHeroBlock block={block} />;
    case 'ourWorkHero':
      return <OurWorkHeroBlock block={block} />;
    case 'richText':
      return <RichTextBlock block={block} />;
    case 'image': {
      const imageURL = getImageURL(block.image, block.imageURL);
      return imageURL ? (
        <section className="sec page-image">
          <div className="w">
            <img src={imageURL} alt={getImageAlt(block.image, block.imageAlt)} loading="lazy" />
            {block.caption && <p>{block.caption}</p>}
          </div>
        </section>
      ) : null;
    }
    case 'cardGrid':
      return <CardGridBlock block={block} />;
    case 'stats':
      return <StatsBlock block={block} />;
    case 'partner': {
      const imageURL = getImageURL(block.image, block.imageURL);
      return (
        <section className="partner-band">
          {imageURL && <img src={imageURL} alt="" loading="lazy" />}
          <h2>{block.heading.split(/\r?\n/).map((line, index) => <span key={`${line}-${index}`}>{line}</span>)}</h2>
          {block.body && <p>{block.body}</p>}
        </section>
      );
    }
    case 'callToAction':
      return (
        <section className="sec soft">
          <div className="w">
            <h2>{block.heading}</h2>
            {block.body && <p className="lead">{block.body}</p>}
            <ActionLink text={block.buttonText} href={block.buttonLink} />
          </div>
        </section>
      );
    case 'faq':
      {
        const appealsStyle = block.style === 'appeals';
        return (
          <section className={appealsStyle ? 'appeals-faq' : 'page-faq'}>
            <div className="w">
              <div className="section-heading">
                <h2>{block.heading || 'Frequently asked questions'}</h2>
                {block.description && <p>{block.description}</p>}
              </div>
              <div className={appealsStyle ? 'appeals-faq-list' : undefined}>
                {(block.questions || []).map((question, index) => (
                  <details key={question.id || `${question.question}-${index}`} open={appealsStyle && index === 0}>
                    <summary>{question.question}{appealsStyle && <span aria-hidden="true">⌄</span>}</summary>
                    <RichText data={question.answer} disableContainer />
                  </details>
                ))}
              </div>
            </div>
          </section>
        );
      }
  }
}

export default function PageBuilder({
  content,
  heroBanners = [],
  donationWidgetEnabled = false,
  donationPresetAmounts,
}: {
  content: Page['content'];
  heroBanners?: HeroBannerSlide[];
  donationWidgetEnabled?: boolean;
  donationPresetAmounts?: number[];
}) {
  return (
    <>
      {content.map((block, index) => (
        <PageBlockView
          key={block.id || `${block.blockType}-${index}`}
          block={block}
          heroBanners={heroBanners}
          donationWidgetEnabled={donationWidgetEnabled}
          donationPresetAmounts={donationPresetAmounts}
        />
      ))}
    </>
  );
}
