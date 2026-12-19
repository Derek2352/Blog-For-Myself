import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/newsreader/wght-italic.css';
import '@fontsource/ibm-plex-mono';
import '@fontsource/ibm-plex-mono/500.css';
import '@/styles/global.css';
import { site } from '@/data/site';
import { SITE_URL } from '@/lib/site-url';
import { A11Y_KEYS } from '@/lib/a11y-prefs';
import { isDraftPreviewBuild } from '@/server/content';
import RouteEffects from './_chrome/RouteEffects';
import SearchShortcut from './_chrome/SearchShortcut';
import Header from './_chrome/Header';
import Footer from './_chrome/Footer';
import Chrome from './_chrome/Chrome';
import PageTransitions from './_chrome/PageTransitions';
import SmoothScroll from './_chrome/SmoothScroll';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: `%s · ${site.title}`,
    default: `${site.title} — Portfolio & Reflections`,
  },
  description: site.description,
  authors: [{ name: site.name }],
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  alternates: {
    types: { 'application/rss+xml': `${SITE_URL}/rss.xml` },
  },
  openGraph: {
    siteName: site.title,
    type: 'website',
    images: [{ url: '/og/site.png', alt: site.title }],
  },
  twitter: { card: 'summary_large_image' },
  ...(isDraftPreviewBuild ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: '#fcfbf7',
  colorScheme: 'light dark',
};

const themeBoot = `
(() => {
  const syncThemeColor = () => {
    const ground = getComputedStyle(document.documentElement).getPropertyValue('--color-ground').trim();
    if (ground) document.getElementById('theme-color')?.setAttribute('content', ground);
    else document.addEventListener('DOMContentLoaded', syncThemeColor, { once: true });
  };
  try {
    const isDark = localStorage.getItem('theme') === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    for (const k of ${JSON.stringify(A11Y_KEYS)}) {
      document.documentElement.classList.toggle('a11y-' + k, localStorage.getItem('a11y-' + k) === '1');
    }
  } catch {}
  document.documentElement.classList.add('js');
  syncThemeColor();
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta name="theme-color" id="theme-color" content="#fcfbf7" />
        <link rel="sitemap" href="/sitemap.xml" />
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-pill focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to content
        </a>
        {isDraftPreviewBuild && (
          <p className="rail border-b border-signal/50 bg-signal/15 px-4 py-1.5 text-center text-signal-text">
            preview build · drafts visible · not the public site
          </p>
        )}
        <Header />
        <p className="sr-only" aria-live="polite" data-route-announce />
        <main id="main" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <Chrome />
        <RouteEffects />
        <PageTransitions />
        <SmoothScroll />
        <SearchShortcut />
      </body>
    </html>
  );
}
