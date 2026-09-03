/**
 * Deterministic image mapping. Photos are chosen by subject, never at random,
 * and each category draws from its own pool so the same picture does not
 * reappear across the whole site.
 *
 * Long-tail Q&A pages carry no photo by design: there are 40 of them and only
 * 34 usable images, so any mapping would repeat one image dozens of times.
 */

import { getArticlesByCategory, type Article } from '@/lib/content';

/** Ordered pools, most-relevant first. Rotated by article order. */
const POOLS: Record<string, string[]> = {
  notarial: ['notary-stamp', 'notary-sealing', 'formal-document', 'will-document',
    'lawyer-senior-woman', 'home-consultation', 'signing-will'],
  basics: ['signing-will', 'home-consultation', 'formal-document',
    'will-document'],
  'will-types': ['will-document', 'formal-document', 'signing-will'],
  registrar: ['notary-stamp', 'formal-document', 'law-books'],
  'after-death': ['law-books', 'gavel', 'house-keys', 'formal-document'],
  objections: ['gavel', 'law-books', 'inheritance-dispute', 'legal-documents'],
  disqualification: ['gavel', 'law-books', 'legal-documents', 'inheritance-dispute'],
  capacity: ['doctor-senior', 'lawyer-senior-woman', 'medical-form', 'home-consultation'],
  'nursing-home': ['lawyer-senior-woman', 'home-consultation', 'doctor-senior'],
  'home-visit': ['home-consultation', 'lawyer-senior-woman', 'meeting-at-cafe'],
  blended: ['family-table', 'family-generations', 'couple-senior', 'hero-family'],
  'common-law': ['couple-senior', 'lawyer-senior-woman', 'family-generations'],
  property: ['house-keys', 'apartment-building', 'israeli-living-room', 'city-property'],
  digital: ['digital-assets-phone', 'laptop-phone', 'cyber-cloud'],
};

const FALLBACK = 'signing-will';

/**
 * Image for an article card or hero, or null where none should be shown.
 * Rotation is by position *within the category*, so a pool cycles through all
 * of its photos instead of only ever reaching the first one or two.
 */
export function imageForArticle(article: Article): string | null {
  if (article.cluster === 'longtail') return null;
  const pool = POOLS[article.category];
  if (!pool || pool.length === 0) return FALLBACK;
  const withinCategory = getArticlesByCategory(article.category).findIndex((a) => a.path === article.path);
  const index = withinCategory >= 0 ? withinCategory : article.order;
  return pool[index % pool.length] ?? FALLBACK;
}

/** Lead image for a knowledge-centre category page. */
export function imageForCategory(categoryId: string): string {
  return POOLS[categoryId]?.[0] ?? FALLBACK;
}
