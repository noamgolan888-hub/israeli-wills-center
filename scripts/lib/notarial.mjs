// Parses the notarial-wills cluster (content/source/notarial.xml).
//
// This document uses a different shape from the main one: titles are Heading1
// rather than Title, the field labels differ ("SEO Title" / "URL מוצע"), the
// FAQ is written as plain "question? answer" paragraphs instead of Heading3
// pairs, and the CTA heading is "הנעה לפעולה". It is therefore parsed
// separately and normalised into the same Article shape.

import { tidy } from './docx.mjs';

const META = [
  { key: 'seoTitle', re: /^SEO Title:\s*(.+)$/ },
  { key: 'path', re: /^URL(?: מוצע| מומלץ)?:\s*(.+)$/ },
  { key: 'keywords', re: /^מילות (?:מפתח|חיפוש):\s*(.+)$/ },
];

const ANSWER = 'תשובה קצרה';
const FAQ = 'שאלות נפוצות';
const CTA = new Set(['הנעה לפעולה', 'CTA']);

const BRAND = 'המרכז הישראלי לצוואות';
const TITLE_LIMIT = 62;

/** Appends the brand only when the title still fits a search-result snippet. */
function withBrand(title) {
  const full = `${title} | ${BRAND}`;
  return full.length <= TITLE_LIMIT ? full : title;
}

/** Splits "שאלה? תשובה." into a question/answer pair. */
function splitFaq(text) {
  const mark = text.indexOf('?');
  if (mark < 0 || mark > text.length - 3) return null;
  return { q: text.slice(0, mark + 1).trim(), a: text.slice(mark + 1).trim() };
}

/** Official sources for a notarial article, by topic. All four appear in the
 *  document's own "מקורות רשמיים" list and are already verified elsewhere. */
function sourcesFor(title, keywords, resolveById) {
  const hay = `${title} ${keywords.join(' ')}`;
  const ids = new Set(['notarial-will-procedure']); // relevant to every article
  if (/הפקד|רשם|אלקטרונ/.test(hay)) ids.add('will-deposit');
  if (/רשם|בפני הרשות|בפני הרשם/.test(hay)) ids.add('will-before-registrar');
  if (/התנגד|צו קיום|לאחר פטירה/.test(hay)) ids.add('probate-order');
  if (/כשירות|רפואי|מבוגר|בית אבות|בית חולים/.test(hay)) ids.add('geriatrics-index');
  if (/נוטריון/.test(hay)) ids.add('notaries-registry');
  return [...ids].map(resolveById).filter(Boolean);
}

/**
 * @param {{style:string,text:string}[]} paras
 * @param {(id:string)=>object|undefined} resolveById
 * @param {number} startOrder
 */
export function parseNotarial(paras, resolveById, startOrder) {
  const titleIdx = paras
    .map((p, i) => (p.style === 'Heading1' && /^\d+\.\s/.test(p.text) ? i : -1))
    .filter((i) => i >= 0);

  return titleIdx.map((from, n) => {
    const to = titleIdx[n + 1] ?? paras.length;
    const meta = { keywords: [] };
    const sections = [];
    const faq = [];
    let answer = '';
    let cta = '';
    let current = null;
    let mode = 'body';

    const close = () => {
      if (current && current.blocks.length) sections.push(current);
      current = null;
    };

    for (let i = from + 1; i < to; i++) {
      const style = paras[i].style;
      const text = tidy(paras[i].text);
      if (!text) continue;

      if (style === 'Heading2' || style === 'Heading1') {
        close();
        if (text === ANSWER) { mode = 'answer'; continue; }
        if (text === FAQ) { mode = 'faq'; continue; }
        if (CTA.has(text)) { mode = 'cta'; continue; }
        mode = 'body';
        current = { heading: text, blocks: [] };
        continue;
      }

      let isMeta = false;
      for (const field of META) {
        const m = field.re.exec(text);
        if (!m) continue;
        if (field.key === 'keywords') {
          meta.keywords = m[1].split(/[,;]/).map((s) => s.trim()).filter(Boolean);
        } else {
          meta[field.key] = m[1].trim();
        }
        isMeta = true;
        break;
      }
      if (isMeta) continue;

      if (mode === 'answer') {
        answer = answer ? `${answer} ${text}` : text;
      } else if (mode === 'faq') {
        const pair = splitFaq(text);
        if (pair) faq.push(pair);
      } else if (mode === 'cta') {
        cta = cta ? `${cta} ${text}` : text;
      } else {
        if (!current) current = { heading: '', blocks: [] };
        const last = current.blocks.at(-1);
        if (style === 'ListBullet') {
          if (last && last.type === 'ul') last.items.push(text);
          else current.blocks.push({ type: 'ul', items: [text] });
        } else {
          current.blocks.push({ type: 'p', text });
        }
      }
    }
    close();

    const title = tidy(paras[from].text).replace(/^\d+\.\s*/, '');
    const urlPath = (meta.path ?? '').replace(/^\/*/, '/').replace(/\/*$/, '/');
    const segments = urlPath.split('/').filter(Boolean);

    return {
      slug: segments.at(-1) ?? '',
      path: urlPath,
      parent: segments.length > 1 ? segments[0] : null,
      cluster: 'notarial',
      order: startOrder + n,
      title,
      // This document's SEO titles omit the brand (unlike the main document),
      // so it is appended only when the result still fits a search result.
      seoTitle: withBrand(meta.seoTitle ?? title),
      keywords: meta.keywords,
      serviceNote: null,
      answer,
      sections,
      faq,
      internalLinks: [],
      cta,
      namedSources: [],
      sources: sourcesFor(title, meta.keywords, resolveById),
    };
  });
}

/** The document's own closing notes — publishing guardrails, kept in the repo. */
export function notarialGuardrails(paras) {
  const start = paras.findIndex((p) => p.style === 'Heading1' && p.text.includes('הערות יישום'));
  if (start < 0) return [];
  return paras
    .slice(start + 1)
    .filter((p) => p.style === 'ListBullet')
    .map((p) => tidy(p.text));
}
