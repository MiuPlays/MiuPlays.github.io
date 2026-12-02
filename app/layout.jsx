import { Geist, Anton } from 'next/font/google';
import '@fortawesome/fontawesome-svg-core/styles.css';
import { config } from '@fortawesome/fontawesome-svg-core';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll/SmoothScroll';
import BackToTop from '@/components/BackToTop/BackToTop';
import SceneLoader from '@/components/Scene/SceneLoader';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';

config.autoAddCss = false; // the stylesheet is imported above

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const anton = Anton({ subsets: ['latin'], weight: '400', variable: '--font-anton', display: 'swap' });

export const viewport = { themeColor: '#0d0518' };

const SITE = 'https://miuplays.github.io';
const DESCRIPTION =
  'Miu Plays – honest gameplay videos of indie games for PC, mobile and web. Watch playlists, discover hidden indie gems, and submit your own game.';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Miu Plays – Indie Game Gameplay Videos', template: '%s | Miu Plays' },
  description: DESCRIPTION,
  applicationName: 'Miu Plays',
  keywords: ['Miu Plays', 'indie games', 'gameplay', 'indie game gameplay', 'game showcase', 'PC games', 'mobile games', 'Sri Lankan games', 'Repuls.io', 'indie game reviews'],
  authors: [{ name: 'Kasun Miu', url: 'https://kasunmiu.github.io/' }],
  creator: 'Kasun Miu',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Miu Plays – Indie Game Gameplay Videos',
    description: DESCRIPTION,
    url: SITE,
    siteName: 'Miu Plays',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Miu Plays' }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Miu Plays – Indie Game Gameplay Videos',
    description: DESCRIPTION,
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: SITE,
      name: 'Miu Plays',
      description: DESCRIPTION,
      inLanguage: 'en',
      publisher: { '@id': `${SITE}/#channel` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE}/#channel`,
      name: 'Miu Plays',
      url: SITE,
      logo: `${SITE}/miuplays.png`,
      sameAs: ['https://www.youtube.com/@MiuPlayGames', 'https://kasunmiu.github.io/'],
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${anton.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SceneLoader />
        <div className="veil" aria-hidden="true" />
        <SmoothScroll>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <BackToTop />
        </SmoothScroll>
      </body>
    </html>
  );
}
