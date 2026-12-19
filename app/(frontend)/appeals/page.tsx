import Link from 'next/link';
import { cache } from 'react';
import type { Metadata } from 'next';
import { getPayload } from 'payload';
import config from '@payload-config';
import PageBuilder from '@/components/PageBuilder';
import AppealCard from '@/components/AppealCard';
import AppealsHeroIllustration from '@/components/AppealsHeroIllustration';
import { appeals } from '@/data/appeals';

export const dynamic = 'force-dynamic';

const getPublishedAppealsPage = cache(async () => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'appeals' } },
    depth: 2,
    limit: 1,
    overrideAccess: false,
  });
  return docs[0] || null;
});

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedAppealsPage();
  return {
    title: page?.seo?.title
      ? { absolute: page.seo.title }
      : page?.title || 'Our Appeals',
    description: page?.seo?.description || undefined,
  };
}

export default async function Appeals() {
  const page = await getPublishedAppealsPage();

  if (page) {
    return <PageBuilder content={page.content} />;
  }

  return <StaticAppealsPage />;
}

function AppealsBreadcrumb() {
  return (
    <nav className="appeals-breadcrumb" aria-label="Breadcrumb">
      <div className="w">
        <Link href="/">Home</Link><span>›</span><Link href="/donate">Donations</Link><span>›</span><span aria-current="page">Appeals</span>
      </div>
    </nav>
  );
}

function StaticAppealsPage() {
  return (
    <>
      <section className="appeals-hero">
        <div className="w appeals-hero-inner">
          <div className="appeals-hero-copy">
            <h1>Changing Lives Together<br />Explore Our Appeals &amp;<br />Make a Difference!</h1>
            <p>Aghosh UK appeals let your generosity bring hope and change. Your donations provide education, healthcare, disaster relief, and community support. Together, we uplift lives and build a brighter future.</p>
            <Link className="btn" href="/donate">Donate Now</Link>
          </div>
          <AppealsHeroIllustration />
        </div>
      </section>
      <AppealsBreadcrumb />
      <section className="appeals-list-section">
        <div className="w">
          <div className="section-heading">
            <span className="eyebrow">Our Emergency Appeals</span>
            <h2>Be the Hope Someone Needs</h2>
            <p>Support a life in need—your donation can bring warmth, education, and dignity to someone’s future.</p>
          </div>
          <div className="appeals-list">
            {appeals.map((appeal) => <AppealCard key={appeal.slug} a={appeal} />)}
          </div>
        </div>
      </section>
      <section className="appeals-faq">
        <div className="w">
          <div className="section-heading">
            <h2>Frequently Asked Questions</h2>
            <p>Answers to common questions about giving to Aghosh UK, where your donation goes and how our appeals help orphans and families in need.</p>
          </div>
          <div className="appeals-faq-list">
            {faqs.map((faq, index) => (
              <details key={faq.question} open={index === 0}>
                <summary>{faq.question}<span aria-hidden="true">⌄</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

const faqs = [
  {
    question: 'What is Aghosh UK?',
    answer: 'Aghosh UK is a registered charity that works to bring hope and positive change to vulnerable communities around the world. Our projects focus on education, healthcare, disaster relief and sustainable development.',
  },
  {
    question: 'How can I make a donation?',
    answer: 'Choose an appeal, select a donation amount and complete your gift through our secure donation process. Available payment options are shown during checkout.',
  },
  {
    question: 'Where do my donations go?',
    answer: 'Your donation supports the appeal you select and helps provide practical assistance to people and communities in need.',
  },
  {
    question: 'Can I choose which appeal my donation supports?',
    answer: 'Yes. Select the appeal you would like to support from the list above before making your donation.',
  },
  {
    question: 'Is my donation Zakat eligible?',
    answer: 'Some appeals accept Zakat. Please check the information on the appeal page or contact Aghosh UK if you need help choosing.',
  },
];
