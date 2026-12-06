import fs from 'node:fs';
import path from 'node:path';

/**
 * "חדשות ופסקי דין": short, plain-language summaries of recent rulings.
 * Edited by hand in content/news.json (not generated, so `npm run content`
 * leaves it alone). Every item must cite its public source.
 */

export interface NewsItem {
  slug: string;
  title: string;
  /** ISO date: of the decision when known, otherwise of the report. */
  date: string;
  dateKind: 'decision' | 'reported';
  court: string;
  caseNumber?: string;
  summary: string;
  sections: { heading: string; paragraphs: string[] }[];
  source: { label: string; url: string };
  related: string[];
}

export const NEWS_BASE = '/חדשות-ופסקי-דין/';

let cache: NewsItem[] | null = null;

export function getNews(): NewsItem[] {
  if (!cache) {
    const file = path.join(process.cwd(), 'content', 'news.json');
    const items = JSON.parse(fs.readFileSync(file, 'utf8')) as NewsItem[];
    cache = items.sort((a, b) => b.date.localeCompare(a.date));
  }
  return cache;
}

export const newsPath = (item: NewsItem): string => `${NEWS_BASE}${item.slug}/`;

export const formatHebrewDate = (iso: string): string =>
  new Intl.DateTimeFormat('he-IL', { dateStyle: 'long' }).format(new Date(iso));

export const dateLabel = (item: NewsItem): string =>
  `${item.dateKind === 'decision' ? 'ניתן ב-' : 'פורסם ב-'}${formatHebrewDate(item.date)}`;
