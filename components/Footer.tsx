import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import { defaultFooterLinks, site } from '@/data/site';

const footerGroups = [
  {
    title: 'Appeals',
    links: [
      ['Hot Meals', '/appeals/gaza-emergency-appeal'],
      ['Orphan Care Pakistan', '/appeals/orphan-care-pakistan'],
      ['Gaza Food Pack', '/appeals/gaza-emergency-appeal'],
      ['Orphan Care Gaza', '/appeals/orphan-care-gaza'],
      ['Clean Water', '/appeals/clean-water'],
    ],
  },
  {
    title: 'Our Work',
    links: [
      ['Orphan Care Pakistan', '/sponsor-an-orphan'],
      ['Healthcare Services', '/about'],
      ['Clean Water Appeal', '/appeals/clean-water'],
      ['Aghosh Homes', '/about'],
      ['Disaster Management', '/appeals/pakistan-flood-appeal'],
      ['Bano Qabil', '/about'],
    ],
  },
];

export default async function Footer() {
  const payload = await getPayload({ config });
  const navigation = await payload.findGlobal({ slug: 'navigation' });
  const footerLinks = navigation.footerLinks?.length ? navigation.footerLinks : defaultFooterLinks;

  return (
    <footer className="bottom">
      <section className="newsletter">
        <div className="w newsletter-inner">
          <div>
            <h2>Stay Connected With Us,<br />Make a Lasting Impact</h2>
            <p>Subscribe to our newsletter to receive inspiring stories, important updates, and new ways you can help support our mission.</p>
          </div>
          <div className="newsletter-action">
            <span className="footer-emblem" aria-hidden="true">A</span>
            <Link className="btn" href="/contact">Get in touch</Link>
          </div>
        </div>
      </section>
      <div className="w footer-content">
        {footerGroups.slice(0, 1).map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            {group.links.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
          </div>
        ))}
        <div>
          <h3>Useful Links</h3>
          {footerLinks.map((item) => <Link key={item.id || item.label} href={item.url}>{item.label}</Link>)}
        </div>
        {footerGroups.slice(1).map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            {group.links.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
          </div>
        ))}
        <div>
          <h3>Contact us</h3>
          {site.addresses.map((address) => <p key={address}>{address}</p>)}
          {site.phones.map((phone) => <a key={phone} href={`tel:${phone.replaceAll(' ', '')}`}>{phone}</a>)}
          <a href="mailto:admin@alkhidmat.org.uk">admin@alkhidmat.org.uk</a>
          <h3 className="social-title">Follow us on Social!</h3>
          <div className="social-links">
            <a href="https://www.facebook.com/alkhidmat.org.uk/">Facebook</a>
            <a href="https://www.instagram.com/alkhidmatuk/">Instagram</a>
            <a href="https://www.youtube.com/">YouTube</a>
          </div>
        </div>
        <div className="fine">© {new Date().getFullYear()} {site.name}. Charity Number: {site.charityNo}. All rights reserved.</div>
      </div>
    </footer>
  );
}
