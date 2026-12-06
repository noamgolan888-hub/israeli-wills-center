/**
 * Every URL on the site except "/" resolves through here.
 *
 * A single catch-all route keeps Hebrew URLs working without Hebrew directory
 * names in the repo, and gives one place that knows the whole page inventory —
 * which the sitemap, the search index and the audits all read from.
 */

import { getNews, newsPath, type NewsItem } from '@/lib/news';
import { getAllArticles, getCategories, getHubs, type Article, type Category, type Hub } from '@/lib/content';

export type Route =
  | { kind: 'article'; article: Article }
  | { kind: 'hub'; hub: Hub }
  | { kind: 'category'; category: Category }
  | { kind: 'knowledge' }
  | { kind: 'search' }
  | { kind: 'contact' }
  | { kind: 'about' }
  | { kind: 'sitemap' }
  | { kind: 'news' }
  | { kind: 'news-item'; item: NewsItem }
  | { kind: 'legal'; page: LegalPageId };

export type LegalPageId = 'privacy' | 'terms' | 'disclaimer' | 'accessibility';

export const KNOWLEDGE_BASE = 'מרכז-הידע';

export const STATIC_ROUTES: { path: string; route: Route; title: string }[] = [
  { path: '/מרכז-הידע/', route: { kind: 'knowledge' }, title: 'מרכז הידע' },
  { path: '/חיפוש/', route: { kind: 'search' }, title: 'חיפוש באתר' },
  { path: '/צור-קשר/', route: { kind: 'contact' }, title: 'צור קשר' },
  { path: '/חדשות-ופסקי-דין/', route: { kind: 'news' }, title: 'חדשות ופסקי דין' },
  { path: '/אודות/', route: { kind: 'about' }, title: 'אודות' },
  { path: '/מפת-אתר/', route: { kind: 'sitemap' }, title: 'מפת אתר' },
  { path: '/מדיניות-פרטיות/', route: { kind: 'legal', page: 'privacy' }, title: 'מדיניות פרטיות' },
  { path: '/תנאי-שימוש/', route: { kind: 'legal', page: 'terms' }, title: 'תנאי שימוש' },
  { path: '/הצהרה-משפטית/', route: { kind: 'legal', page: 'disclaimer' }, title: 'הצהרה משפטית' },
  { path: '/נגישות/', route: { kind: 'legal', page: 'accessibility' }, title: 'נגישות' },
];

const normalise = (segments: string[]): string =>
  `/${segments.map((s) => decodeURIComponent(s)).filter(Boolean).join('/')}/`;

export function resolveRoute(segments: string[]): Route | null {
  const path = normalise(segments);

  const staticMatch = STATIC_ROUTES.find((r) => r.path === path);
  if (staticMatch) return staticMatch.route;

  const newsItem = getNews().find((n) => newsPath(n) === path);
  if (newsItem) return { kind: 'news-item', item: newsItem };

  const category = getCategories().find((c) => c.ownPage && c.path === path);
  if (category) return { kind: 'category', category };

  // An article wins over a hub of the same name: /התנגדות-לצוואה/ is both the
  // cluster parent and a real anchor guide, and the guide is the richer page.
  const article = getAllArticles().find((a) => a.path === path);
  if (article) return { kind: 'article', article };

  const hub = getHubs().find((h) => `/${h.slug}/` === path);
  if (hub) return { kind: 'hub', hub };

  return null;
}

/** Every path the site renders, "/" included. Used by sitemap and audits. */
export function getAllPaths(): string[] {
  return [
    '/',
    ...getHubs()
      .map((h) => `/${h.slug}/`)
      // Skip hubs shadowed by an anchor article at the same URL.
      .filter((p) => !getAllArticles().some((a) => a.path === p)),
    ...STATIC_ROUTES.map((r) => r.path),
    ...getCategories().filter((c) => c.ownPage).map((c) => c.path),
    ...getAllArticles().map((a) => a.path),
    ...getNews().map(newsPath),
  ];
}

/** Route params for generateStaticParams on the catch-all segment. */
export function getAllRouteParams(): { path: string[] }[] {
  return getAllPaths()
    .filter((p) => p !== '/')
    .map((p) => ({ path: p.split('/').filter(Boolean) }));
}
