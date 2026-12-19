import Link from 'next/link';
import DonationWidget from '@/components/DonationWidget';
import DonateAppealCarousel from '@/components/DonateAppealCarousel';
import { appeals } from '@/data/appeals';
import { site } from '@/data/site';

export const metadata = { title: 'Donate' };

type Props = {
  searchParams: Promise<{ appeal?: string | string[] }>;
};

export default async function Donate({ searchParams }: Props) {
  const params = await searchParams;
  const requestedAppeal = Array.isArray(params.appeal) ? params.appeal[0] : params.appeal;
  const selectedAppeal = appeals.find((appeal) => (
    appeal.slug === requestedAppeal
    || appeal.title.toLowerCase() === requestedAppeal?.toLowerCase()
  )) || appeals.find((appeal) => appeal.slug === 'winter-relief-gaza') || appeals[0];
  const projectOptions = appeals.map((appeal) => (
    <option key={appeal.slug} value={appeal.title} />
  ));

  return (
    <>
      <section className="donate-search-hero">
        <div className="w donate-search-content">
          <h1>Search our projects</h1>
          <p>
            Aghosh UK, a trusted partner of Alkhidmat Foundation Pakistan, works together
            to uplift lives through relief, rehabilitation and development.
          </p>
          <form className="donate-search-form" action="/donate#donation-box" method="get">
            <label className="sr-only" htmlFor="donate-project-search">Search projects</label>
            <input
              id="donate-project-search"
              type="search"
              name="appeal"
              list="donate-project-options"
              defaultValue={selectedAppeal.title}
              placeholder="Search for a project"
              autoComplete="off"
              required
            />
            <datalist id="donate-project-options">{projectOptions}</datalist>
            <button className="btn" type="submit">Continue <span aria-hidden="true">›</span></button>
          </form>
        </div>
      </section>

      <section className="donate-widget-section" id="donation-box" aria-label="Make a donation">
        <DonationWidget
          compact
          defaultAppeal={selectedAppeal.slug}
          presets={selectedAppeal.presets}
          title={selectedAppeal.title}
        />
      </section>

      <section className="donate-current-appeals">
        <div className="w">
          <div className="donate-section-heading">
            <h2>Our Current Appeals</h2>
            <Link className="btn" href="/appeals">View all</Link>
          </div>
          <DonateAppealCarousel items={appeals} />
        </div>
      </section>

      <section className="donate-other-appeals">
        <div className="w">
          <h2>Other Appeals</h2>
          <div className="donate-appeal-tags">
            {appeals.map((appeal) => (
              <Link
                className={appeal.slug === selectedAppeal.slug ? 'active' : ''}
                href={`/donate?appeal=${encodeURIComponent(appeal.slug)}#donation-box`}
                key={appeal.slug}
              >
                {appeal.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="donate-other-ways">
        <div className="w">
          <h2>Other ways to give</h2>
          <p className="donate-other-ways-intro">There are a number of different ways you can donate to Aghosh.</p>
          <div className="donate-other-ways-grid">
            <article>
              <h3>Donate by Bank Transfer</h3>
              <p>Contact our team for bank transfer details and include the appeal you want to support.</p>
              <Link href="/contact">Request bank details</Link>
            </article>
            <article>
              <h3>Donate by phone</h3>
              <p>Call our team for help with your donation or Gift Aid.</p>
              <a href={`tel:${site.phones[0].replace(/[^\d+]/g, '')}`}>{site.phones[0]}</a>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
