/**
 * Build-time content API. Reads the JSON produced by `npm run content` from
 * content/, which is generated from the source Word document. Nothing here
 * mutates content; it only shapes it for rendering.
 */

import fs from 'node:fs';
import path from 'node:path';

const CONTENT_DIR = path.join(process.cwd(), 'content');

export type ClusterId = 'anchor' | 'longtail' | 'objections' | 'blended' | 'notarial';

export type Block =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] };

export interface Section {
  heading: string;
  blocks: Block[];
  /** True when this exact prose also appears on sibling articles. */
  shared: boolean;
}

export interface OfficialSource {
  id: string;
  label: string;
  url: string;
}

export interface Article {
  slug: string;
  path: string;
  parent: string | null;
  cluster: ClusterId;
  order: number;
  title: string;
  seoTitle: string;
  keywords: string[];
  serviceNote: string | null;
  answer: string;
  sections: Section[];
  faq: { q: string; a: string }[];
  faqShared: boolean;
  internalLinks: string[];
  cta: string;
  namedSources: string[];
  sources: OfficialSource[];
  category: string;
  uniqueWords: number;
  /** Date the source document was authored, not the build date. */
  updatedAt: string;
  /** True when this exact short answer also appears on sibling articles. */
  answerShared: boolean;
  /** Text unique to this page, used for the meta description. */
  description: string;
}

export interface Category {
  id: string;
  slug: string;
  title: string;
  blurb: string;
  /** Canonical URL for this topic — a hub or anchor article when one owns it. */
  path: string;
  /** False when another page already covers the topic at `path`. */
  ownPage: boolean;
}

export interface Hub {
  slug: string;
  title: string;
  lead: string;
  intro: string[];
  bullets: string[];
  clusters: ClusterId[];
  categories: string[];
  image: string | null;
}

interface SiteData {
  officialSources: OfficialSource[];
  rulings: string[];
  sourcesWithoutVerifiedUrl: string[];
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8')) as T;
}

let articleCache: Article[] | null = null;

export function getAllArticles(): Article[] {
  if (articleCache) return articleCache;
  const dir = path.join(CONTENT_DIR, 'articles');
  articleCache = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Article)
    .sort((a, b) => a.order - b.order);
  return articleCache;
}

export const getCategories = (): Category[] => readJson<Category[]>('categories.json');
export const getSiteData = (): SiteData => readJson<SiteData>('site.json');

export function getHubs(): Hub[] {
  return readJson<{ hubs: Hub[] }>('hubs.json').hubs;
}

export function getObjectionsExtras(): { lead: string; proceduralFacts: string[] } {
  return readJson<{ objections: { lead: string; proceduralFacts: string[] } }>('hubs.json').objections;
}

export const getArticleByPath = (p: string): Article | undefined =>
  getAllArticles().find((a) => a.path === p);

export const getArticlesByCluster = (cluster: ClusterId): Article[] =>
  getAllArticles().filter((a) => a.cluster === cluster);

export const getArticlesByCategory = (categoryId: string): Article[] =>
  getAllArticles().filter((a) => a.category === categoryId);

export const getArticlesByParent = (parent: string): Article[] =>
  getAllArticles().filter((a) => a.parent === parent);

export const getCategoryBySlug = (slug: string): Category | undefined =>
  getCategories().find((c) => c.slug === slug);

export const getHubBySlug = (slug: string): Hub | undefined =>
  getHubs().find((h) => h.slug === slug);

/**
 * The document references other guides by short label. There are only 18
 * distinct labels, so they are mapped explicitly — a fuzzy match would
 * silently point "כשירות לצוואה" at the wrong one of three similar titles.
 */
const INTERNAL_LINK_TARGETS: Record<string, string> = {
  'איך עושים צוואה': '/איך-עושים-צוואה-בישראל/',
  'צוואה הדדית': '/צוואה-הדדית/',
  'הפקדת צוואה': '/הפקדת-צוואה-אצל-רשם-הירושה/',
  'צו קיום צוואה': '/צו-קיום-צוואה/',
  'התנגדות לצוואה': '/התנגדות-לצוואה/',
  'התנגדות לצוואה – המדריך המלא': '/התנגדות-לצוואה/',
  'צוואה עד הבית': '/צוואה-עד-הבית/',
  'צוואה בעדים': '/צוואה-בעדים/',
  'כשירות לצוואה': '/כשירות-לערוך-צוואה/',
  'השפעה בלתי הוגנת': '/השפעה-בלתי-הוגנת-בצוואה/',
  'מעורבות יורש': '/התנגדות-לצוואה/מעורבות-יורש-בעריכת-צוואה/',
  'זיוף צוואה': '/התנגדות-לצוואה/זיוף-חתימה-על-צוואה/',
  'ביטול צו קיום': '/ביטול-צו-קיום-צוואה/',
  'צוואה בפרק ב׳': '/צוואה-בפרק-ב/',
  'ידועים בציבור': '/צוואה-לידועים-בציבור/',
  'צוואה ודירה': '/צוואה-ודירה/',
  'יורש אחר יורש': '/שאלות-צוואה/מה-זה-יורש-אחר-יורש/',
  'הסכם ממון וצוואה': '/פרק-ב/הסכם-ממון-וצוואה-מה-ההבדל/',
};

export interface ResolvedLink {
  label: string;
  href: string;
}

/** Resolves an article's internal-link labels, dropping self-links. */
export function resolveInternalLinks(article: Article): ResolvedLink[] {
  const seen = new Set<string>();
  const out: ResolvedLink[] = [];
  for (const label of article.internalLinks) {
    const href = INTERNAL_LINK_TARGETS[label];
    if (!href || href === article.path || seen.has(href)) continue;
    seen.add(href);
    out.push({ label, href });
  }
  return out;
}

export const internalLinkTargets = INTERNAL_LINK_TARGETS;

/**
 * Related articles chosen by topic relationship, never at random:
 * same category first, then same cluster, then the cluster's anchor guide.
 */
export function getRelatedArticles(article: Article, limit = 4): Article[] {
  const all = getAllArticles();
  const pool = all.filter((a) => a.path !== article.path);
  const score = (a: Article): number => {
    let n = 0;
    if (a.category === article.category) n += 6;
    if (a.cluster === article.cluster) n += 3;
    if (a.parent && a.parent === article.parent) n += 2;
    if (a.cluster === 'anchor') n += 2;
    // The notarial cluster is the service the site actually sells, so it is
    // surfaced ahead of equally-related general guides.
    if (a.cluster === 'notarial' && article.cluster !== 'notarial') n += 2;
    const shared = a.keywords.filter((k) => article.keywords.includes(k)).length;
    return n + shared * 4;
  };
  return pool
    .map((a) => ({ a, s: score(a) }))
    .sort((x, y) => y.s - x.s || x.a.order - y.a.order)
    .slice(0, limit)
    .map(({ a }) => a);
}

/** Meta description: text unique to this page, trimmed to a sane length. */
export function metaDescription(article: Article): string {
  const text = (article.description || article.answer).replace(/\s+/g, ' ').trim();
  if (text.length <= 158) return text;
  const cut = text.slice(0, 158);
  const stop = cut.lastIndexOf(' ');
  return `${cut.slice(0, stop > 100 ? stop : 158).trim()}…`;
}
