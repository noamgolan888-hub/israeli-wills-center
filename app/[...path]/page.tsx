import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllRouteParams, resolveRoute, STATIC_ROUTES, type Route } from '@/lib/routes';
import { getArticlesByCategory, metaDescription } from '@/lib/content';
import { imageForArticle, imageForCategory } from '@/lib/imageMapping';
import { ArticlePage } from '@/components/pages/ArticlePage';
import { HubPage } from '@/components/pages/HubPage';
import { CategoryPage } from '@/components/pages/CategoryPage';
import { KnowledgePage } from '@/components/pages/KnowledgePage';
import { SearchPage } from '@/components/pages/SearchPage';
import { ContactPage } from '@/components/pages/ContactPage';
import { AboutPage } from '@/components/pages/AboutPage';
import { SitemapPage } from '@/components/pages/SitemapPage';
import { LegalPage } from '@/components/pages/LegalPage';
import { NewsPage, NewsItemPage } from '@/components/pages/NewsPage';

/**
 * Every URL except "/" is rendered here. A single catch-all keeps the Hebrew
 * URLs from the source document working without Hebrew directory names, and
 * gives lib/routes.ts one authoritative view of the page inventory.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllRouteParams();
}

type Params = { path: string[] };

function ogImageFor(route: Route): string | null {
  if (route.kind === 'article') return imageForArticle(route.article);
  if (route.kind === 'category') return imageForCategory(route.category.id);
  if (route.kind === 'hub') return route.hub.image;
  if (route.kind === 'news' || route.kind === 'news-item') return 'gavel';
  return null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { path } = await params;
  const route = resolveRoute(path);
  if (!route) return { title: 'העמוד לא נמצא' };

  const url = `/${path.map((s) => decodeURIComponent(s)).join('/')}/`;
  let title: string;
  let description: string;
  // The document's "Title SEO" values already end with the site name, so those
  // are emitted verbatim instead of going through the "%s | siteName" template.
  let titleIsAbsolute = false;

  switch (route.kind) {
    case 'article':
      title = route.article.seoTitle;
      titleIsAbsolute = true;
      description = metaDescription(route.article);
      break;
    case 'hub':
      title = route.hub.title;
      description = route.hub.lead;
      break;
    case 'news-item':
      title = route.item.title;
      description = route.item.summary;
      break;
    case 'category': {
      const count = getArticlesByCategory(route.category.id).length;
      title = route.category.title;
      description = `${route.category.blurb} ${count} מאמרים בנושא באתר המרכז הישראלי לצוואות.`;
      break;
    }
    default: {
      const entry = STATIC_ROUTES.find((r) => r.path === url);
      title = entry?.title ?? 'המרכז הישראלי לצוואות';
      description =
        route.kind === 'knowledge'
          ? 'מרכז הידע: מאמרים על צוואות, ירושה, התנגדויות, כשירות ותכנון לפרק ב.'
          : route.kind === 'contact'
            ? 'יצירת קשר עם המרכז הישראלי לצוואות. ייעוץ בוואטסאפ חינם, ופגישה במקום שנוח לכם.'
            : route.kind === 'news'
              ? 'תקצירים בשפה פשוטה של פסקי דין חדשים בנושא צוואות וירושה, ומה אפשר ללמוד מהם.'
              : route.kind === 'search'
              ? 'חיפוש מהיר בכל המאמרים באתר לפי כותרת, מילות מפתח, תקציר וקטגוריה.'
              : route.kind === 'about'
                ? 'אודות המרכז הישראלי לצוואות – מאגר ידע בעברית על צוואות וירושה.'
                : route.kind === 'sitemap'
                  ? 'מפת האתר: כל המאמרים, הקטגוריות ועמודי המידע.'
                  : `${entry?.title ?? ''} – המרכז הישראלי לצוואות.`;
    }
  }

  const image = ogImageFor(route);
  // Search results should not be indexed as separate pages.
  const robots = route.kind === 'search' ? { index: false, follow: true } : undefined;

  return {
    title: titleIsAbsolute ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    ...(robots ? { robots } : {}),
    openGraph: {
      type: route.kind === 'article' || route.kind === 'news-item' ? 'article' : 'website',
      title,
      description,
      url,
      ...(image ? { images: [{ url: `/images/${image}-800.jpg`, width: 800, height: 500 }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(image ? { images: [`/images/${image}-800.jpg`] } : {}),
    },
  };
}

export default async function CatchAllPage({ params }: { params: Promise<Params> }) {
  const { path } = await params;
  const route = resolveRoute(path);
  if (!route) notFound();

  switch (route.kind) {
    case 'article':
      return <ArticlePage article={route.article} />;
    case 'hub':
      return <HubPage hub={route.hub} />;
    case 'category':
      return <CategoryPage category={route.category} />;
    case 'knowledge':
      return <KnowledgePage />;
    case 'search':
      return <SearchPage />;
    case 'contact':
      return <ContactPage />;
    case 'about':
      return <AboutPage />;
    case 'sitemap':
      return <SitemapPage />;
    case 'legal':
      return <LegalPage page={route.page} />;
    case 'news':
      return <NewsPage />;
    case 'news-item':
      return <NewsItemPage item={route.item} />;
  }
}
