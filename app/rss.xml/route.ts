import { getAllArticles, metaDescription } from '@/lib/content';
import { SITE_CONFIG } from '@/lib/siteConfig';

export const dynamic = 'force-static';

const escape = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Feed of the anchor guides — the pages worth following, not all 115. */
export function GET(): Response {
  const abs = (p: string) => new URL(p, SITE_CONFIG.url).toString();
  const articles = getAllArticles()
    .filter((a) => a.cluster === 'anchor')
    .slice(0, 30);

  const items = articles
    .map(
      (a) => `    <item>
      <title>${escape(a.title)}</title>
      <link>${abs(a.path)}</link>
      <guid isPermaLink="true">${abs(a.path)}</guid>
      <description>${escape(metaDescription(a))}</description>
      <pubDate>${new Date(a.updatedAt).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(SITE_CONFIG.siteName)}</title>
    <link>${SITE_CONFIG.url}</link>
    <description>${escape(SITE_CONFIG.description)}</description>
    <language>he-il</language>
    <atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  });
}
