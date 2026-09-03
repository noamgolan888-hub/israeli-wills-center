import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/lib/siteConfig';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Search results pages add no value to an index.
        disallow: ['/api/', '/חיפוש/'],
      },
    ],
    sitemap: new URL('/sitemap.xml', SITE_CONFIG.url).toString(),
    host: SITE_CONFIG.url,
  };
}
