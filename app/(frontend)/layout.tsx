import '../globals.css';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BackToTop from '@/components/BackToTop';
import PublicSiteProviders from '@/components/PublicSiteProviders';
import { site } from '@/data/site';

export const revalidate = 60;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Aghosh UK – Alkhidmat Foundation', template: '%s | Aghosh UK' },
  description: 'UK registered charity supporting orphans and families in Gaza and Pakistan. Give your Zakat and Sadaqah today.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,700&family=Public+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <PublicSiteProviders>
          <Header />
          <main>{children}</main>
          <Footer />
          <BackToTop />
        </PublicSiteProviders>
      </body>
    </html>
  );
}
