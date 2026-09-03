import type { Metadata, Viewport } from 'next';
import { Frank_Ruhl_Libre, Heebo } from 'next/font/google';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { StickyActions } from '@/components/StickyActions';
import { organizationSchema, websiteSchema, JsonLd } from '@/lib/schema';
import { SITE_CONFIG } from '@/lib/siteConfig';
import '@/styles/globals.css';

/**
 * Frank Ruhl Libre is the classic Hebrew book serif (Rafael Frank, 1908) and
 * still the standard face for Hebrew publishing. For a wills practice it reads
 * as authority and permanence — the register of a document meant to last —
 * which a geometric sans cannot carry. Used for headings only.
 */
const display = Frank_Ruhl_Libre({
  subsets: ['hebrew'],
  weight: ['500', '700', '800'],
  display: 'swap',
  variable: '--font-frank',
  preload: true,
});

// Body and UI. Self-hosted by next/font, so no render-blocking Google request.
const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '500', '700', '800'],
  display: 'swap',
  variable: '--font-heebo',
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.siteName} | ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.siteName}`,
  },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.siteName,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: SITE_CONFIG.locale,
    siteName: SITE_CONFIG.siteName,
    title: `${SITE_CONFIG.siteName} | ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_CONFIG.siteName,
    description: SITE_CONFIG.description,
  },
  robots: { index: true, follow: true },
  // Verification tokens are added once the real properties exist; none invented.
  ...(SITE_CONFIG.analytics.googleSiteVerification
    ? { verification: { google: SITE_CONFIG.analytics.googleSiteVerification } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: '#111111',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={SITE_CONFIG.lang} dir={SITE_CONFIG.dir} className={`${heebo.variable} ${display.variable}`}>
      <body>
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <a className="skip-link" href="#main">
          דילוג לתוכן הראשי
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <StickyActions />
      </body>
    </html>
  );
}
