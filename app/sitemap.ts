import type { MetadataRoute } from 'next';
import { getAllArticles, getCategories, getHubs } from '@/lib/content';
import { STATIC_ROUTES } from '@/lib/routes';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { getNews, newsPath } from '@/lib/news';

/**
 * Machine-readable sitemap covering every rendered page, including all 115
 * articles. The human-readable version lives at /מפת-אתר/.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const abs = (p: string) => new URL(p, SITE_CONFIG.url).toString();
  const lastModified = articles[0]?.updatedAt ?? new Date().toISOString().slice(0, 10);

  const hubPaths = getHubs()
    .map((h) => `/${h.slug}/`)
    .filter((p) => !articles.some((a) => a.path === p));

  return [
    { url: abs('/'), lastModified, changeFrequency: 'weekly', priority: 1 },
    ...hubPaths.map((p) => ({
      url: abs(p), lastModified, changeFrequency: 'weekly' as const, priority: 0.9,
    })),
    ...getCategories().filter((c) => c.ownPage).map((c) => ({
      url: abs(c.path), lastModified, changeFrequency: 'weekly' as const, priority: 0.7,
    })),
    ...articles.map((a) => ({
      url: abs(a.path),
      lastModified: a.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: a.cluster === 'anchor' ? 0.9 : 0.6,
    })),
    ...getNews().map((n) => ({
      url: abs(newsPath(n)), lastModified: n.date, changeFrequency: 'yearly' as const, priority: 0.6,
    })),
    ...STATIC_ROUTES
      // Search results are not indexable, so they stay out of the sitemap.
      .filter((r) => r.route.kind !== 'search')
      .map((r) => ({
        url: abs(r.path),
        lastModified,
        changeFrequency: 'monthly' as const,
        priority: r.route.kind === 'contact' || r.route.kind === 'knowledge' || r.route.kind === 'news' ? 0.8 : 0.4,
      })),
  ];
}
