/**
 * JSON-LD builders.
 *
 * Only schema that matches what the visitor actually sees is emitted:
 *  - FAQPage is attached to the cluster hubs, where a given FAQ is presented
 *    once. It is deliberately NOT repeated on every article, because the four
 *    clusters share one FAQ across 20-40 pages and duplicating it site-wide
 *    would be misleading structured data.
 *  - SearchAction is emitted because the site has a real, working search page.
 */

import type { Article, OfficialSource } from '@/lib/content';
import { SITE_CONFIG } from '@/lib/siteConfig';

const abs = (path: string): string => new URL(path, SITE_CONFIG.url).toString();

export function JsonLd({ data }: { data: object[] }) {
  return (
    <script
      type="application/ld+json"
      // Content is generated from our own typed data, never from user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data.length === 1 ? data[0] : data) }}
    />
  );
}

export function organizationSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': abs('/#organization'),
    name: SITE_CONFIG.siteName,
    url: SITE_CONFIG.url,
    description: SITE_CONFIG.description,
    areaServed: { '@type': 'Country', name: 'ישראל' },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: `+${SITE_CONFIG.whatsapp}`,
        contactType: 'customer service',
        availableLanguage: ['he'],
      },
    ],
  };
}

export function websiteSchema(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': abs('/#website'),
    url: SITE_CONFIG.url,
    name: SITE_CONFIG.siteName,
    inLanguage: 'he-IL',
    publisher: { '@id': abs('/#organization') },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: abs('/חיפוש/?q={search_term_string}') },
      'query-input': 'required name=search_term_string',
    },
  };
}

export interface Crumb {
  label: string;
  href: string;
}

export function breadcrumbSchema(crumbs: Crumb[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      item: abs(c.href),
    })),
  };
}

export function webPageSchema({ title, description, path }: { title: string; description: string; path: string }): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': abs(`${path}#webpage`),
    url: abs(path),
    name: title,
    description,
    inLanguage: 'he-IL',
    isPartOf: { '@id': abs('/#website') },
  };
}

export function articleSchema(article: Article, description: string, sources: OfficialSource[], updated: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': abs(`${article.path}#article`),
    headline: article.title,
    description,
    inLanguage: 'he-IL',
    mainEntityOfPage: { '@id': abs(`${article.path}#webpage`) },
    publisher: { '@id': abs('/#organization') },
    isAccessibleForFree: true,
    dateModified: updated,
    about: article.keywords.map((k) => ({ '@type': 'Thing', name: k })),
    ...(sources.length
      ? { citation: sources.map((s) => ({ '@type': 'CreativeWork', name: s.label, url: s.url })) }
      : {}),
  };
}

/** Only call where the questions and answers are visibly rendered once. */
export function faqSchema(faq: { q: string; a: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}
