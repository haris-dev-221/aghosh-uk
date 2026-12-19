import Link from 'next/link';
import { getPayload } from 'payload';
import config from '@payload-config';
import { defaultHeaderMenu, site } from '@/data/site';
import type { SiteSetting } from '@/payload-types';
import MainNavigation from './MainNavigation';
import HeaderLogoCarousel, { type HeaderLogoImage } from './HeaderLogoCarousel';
import { DonationBasketButton } from '@/components/DonationBasket';

function getHeaderLogo(upload: SiteSetting['logo'] | SiteSetting['alternateLogo']): HeaderLogoImage | null {
  if (!upload || typeof upload !== 'object' || typeof upload.url !== 'string' || !upload.url) {
    return null;
  }

  return {
    src: upload.url,
    width: upload.width || 180,
    height: upload.height || 54,
  };
}

export default async function Header() {
  const payload = await getPayload({ config });
  const [navigation, settings] = await Promise.all([
    payload.findGlobal({ slug: 'navigation' }),
    payload.findGlobal({ slug: 'site-settings', depth: 1 }),
  ]);
  const menuItems = navigation.headerMenu?.length ? navigation.headerMenu : defaultHeaderMenu;
  const logos = [getHeaderLogo(settings.logo), getHeaderLogo(settings.alternateLogo)]
    .filter((logo): logo is HeaderLogoImage => logo !== null);

  return (
    <header className="top"><div className="w">
      <HeaderLogoCarousel logos={logos} siteName={site.name} tagline={site.tagline} />
      <MainNavigation items={menuItems} />
      <DonationBasketButton />
      <Link className="header-account" href="/account" aria-label="My Account" title="My Account">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.1 0-7.5 2.1-7.5 4.7V21h15v-2.3C19.5 16.1 16.1 14 12 14Z" />
        </svg>
      </Link>
      <Link className="btn header-donate" href="/donate">Donate Now <span aria-hidden="true">♥</span></Link>
    </div></header>
  );
}
