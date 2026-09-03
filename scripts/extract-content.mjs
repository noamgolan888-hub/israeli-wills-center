// Converts content/source/document.xml into the typed JSON content layer under
// content/articles/. Run with `npm run content`. The Word file stays the single
// source of truth; nothing here invents or rewrites copy.

import fs from 'node:fs';
import path from 'node:path';
import { readParagraphs, tidy } from './lib/docx.mjs';
import { resolveSource, sourcesForArticle, OFFICIAL_SOURCES } from './lib/sources.mjs';
import { CATEGORIES, categoryFor } from './lib/categories.mjs';
import { buildHubs, objectionsHubExtras } from './lib/hubs.mjs';
import { parseNotarial, notarialGuardrails } from './lib/notarial.mjs';
import { loadOverlays, applyHumanEdits } from './lib/humanize.mjs';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'content', 'articles');
const HUMAN_DIR = path.join(ROOT, 'content', 'humanized');

// Cluster boundaries follow the four batches in the document, in order.
const CLUSTERS = [
  { id: 'anchor', count: 20, parent: null, title: 'מדריכי העוגן' },
  { id: 'longtail', count: 40, parent: 'שאלות-צוואה', title: 'שאלות ותשובות' },
  { id: 'objections', count: 30, parent: 'התנגדות-לצוואה', title: 'התנגדות לצוואה' },
  { id: 'blended', count: 25, parent: 'פרק-ב', title: 'פרק ב ומשפחות מורכבות' },
];

const META = [
  { key: 'path', re: /^URL(?: מומלץ)?:\s*(.+)$/ },
  { key: 'seoTitle', re: /^Title SEO:\s*(.+)$/ },
  { key: 'keywords', re: /^מילות (?:חיפוש(?: לשילוב טבעי)?|מפתח):\s*(.+)$/ },
  { key: 'serviceNote', re: /^פגישה במקום שנוח לכם:\s*(.+)$/ },
];

const ANSWER_HEADINGS = new Set(['תשובה קצרה', 'התשובה בקצרה']);
const FAQ_HEADING = 'שאלות נפוצות';
const LINKS_HEADINGS = new Set(['קישורים פנימיים', 'קישורים פנימיים מומלצים']);
const SOURCES_HEADING = 'מקורות שימושיים';
const CTA_HEADINGS = new Set(['CTA', 'CTA מותאם לסכסוך']);

function clusterOf(index) {
  let start = 0;
  for (const c of CLUSTERS) {
    if (index < start + c.count) return c;
    start += c.count;
  }
  throw new Error(`article ${index} falls outside the declared clusters`);
}

function parseArticle(paras, from, to, index) {
  const cluster = clusterOf(index);
  const meta = { keywords: [] };
  const sections = [];
  const faq = [];
  let internalLinks = [];
  let answer = '';
  let cta = '';
  const namedSources = [];

  let current = null; // open body section
  let pendingQuestion = null;
  let mode = 'body';

  const closeSection = () => {
    if (current && current.blocks.length) sections.push(current);
    current = null;
  };

  for (let i = from + 1; i < to; i++) {
    const entry = paras[i];
    const style = entry.style;
    const text = tidy(entry.text);
    if (!text) continue;
    if (style === 'Title') break;

    if (style === 'Heading2') {
      closeSection();
      pendingQuestion = null;
      if (ANSWER_HEADINGS.has(text)) { mode = 'answer'; continue; }
      if (text === FAQ_HEADING) { mode = 'faq'; continue; }
      if (LINKS_HEADINGS.has(text)) { mode = 'links'; continue; }
      if (text === SOURCES_HEADING) { mode = 'sources'; continue; }
      if (CTA_HEADINGS.has(text)) { mode = 'cta'; continue; }
      mode = 'body';
      current = { heading: text, blocks: [] };
      continue;
    }

    if (style === 'Heading3') {
      if (mode === 'faq') { pendingQuestion = text; continue; }
      closeSection();
      current = { heading: text, blocks: [] };
      mode = 'body';
      continue;
    }

    // Metadata lines appear as plain paragraphs directly under the title.
    let matchedMeta = false;
    for (const field of META) {
      const m = field.re.exec(text);
      if (!m) continue;
      if (field.key === 'keywords') {
        meta.keywords = m[1].split(/[;,]/).map((s) => s.trim()).filter(Boolean);
      } else {
        meta[field.key] = m[1].trim();
      }
      matchedMeta = true;
      break;
    }
    if (matchedMeta) continue;

    if (mode === 'answer') {
      answer = answer ? `${answer} ${text}` : text;
    } else if (mode === 'faq') {
      if (pendingQuestion) { faq.push({ q: pendingQuestion, a: text }); pendingQuestion = null; }
    } else if (mode === 'links') {
      internalLinks = text.split('|').map((s) => s.trim()).filter(Boolean);
    } else if (mode === 'sources') {
      namedSources.push(text);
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
  closeSection();

  const title = tidy(paras[from].text).replace(/^\d+\.\s*/, '');
  const urlPath = (meta.path ?? '').replace(/^\/*/, '/').replace(/\/*$/, '/');
  const segments = urlPath.split('/').filter(Boolean);
  const slug = segments.at(-1) ?? '';

  return {
    slug,
    path: urlPath,
    parent: segments.length > 1 ? segments[0] : null,
    cluster: cluster.id,
    order: index,
    title,
    seoTitle: meta.seoTitle ?? `${title} | המרכז הישראלי לצוואות`,
    keywords: meta.keywords,
    serviceNote: meta.serviceNote ?? null,
    answer,
    sections,
    faq,
    internalLinks,
    cta,
    namedSources,
    sources: sourcesForArticle({ cluster: cluster.id, title, keywords: meta.keywords }),
  };
}

// ---------------------------------------------------------------- run

// "Last updated" reflects when the source document was authored, not when the
// site was built — claiming a fresh date on every deploy would be false.
const CONTENT_UPDATED_AT = fs
  .statSync(path.join(ROOT, 'content/source/source.docx'))
  .mtime.toISOString()
  .slice(0, 10);

const paras = readParagraphs(fs.readFileSync(path.join(ROOT, 'content/source/document.xml'), 'utf8'));
const titleIdx = paras.map((p, i) => (p.style === 'Title' ? i : -1)).filter((i) => i >= 0);

const mainArticles = titleIdx.map((from, n) =>
  parseArticle(paras, from, titleIdx[n + 1] ?? paras.length, n),
);

// The notarial-wills cluster ships as a second document with its own layout.
const notarialParas = readParagraphs(
  fs.readFileSync(path.join(ROOT, 'content/source/notarial.xml'), 'utf8'),
);
const sourceById = (id) => OFFICIAL_SOURCES.find((s) => s.id === id);
const notarialArticles = parseNotarial(notarialParas, sourceById, mainArticles.length);

const articles = [...mainArticles, ...notarialArticles];

// Human-editing layer. Replaces the documents' pasted-in boilerplate prose with
// per-article writing before anything downstream measures duplication, so the
// numbers below describe what actually ships.
const humanised = applyHumanEdits(articles, loadOverlays(HUMAN_DIR));

// Flag every block of prose reused across articles. These are cluster
// boilerplate, not per-article writing, so the UI renders them as shared
// panels rather than as unique article body copy.
const seen = new Map();
const key = (s) => s.slice(0, 400);
const blockText = (b) => (b.type === 'p' ? b.text : b.items.join(' '));
for (const a of articles) {
  for (const s of a.sections) for (const b of s.blocks) {
    const t = key(blockText(b));
    seen.set(t, (seen.get(t) ?? 0) + 1);
  }
  for (const f of a.faq) seen.set(key(f.a), (seen.get(key(f.a)) ?? 0) + 1);
}
// Count answers too, so a shared "short answer" is not used as a meta
// description on a dozen sibling pages.
const answerUses = new Map();
for (const a of articles) answerUses.set(a.answer, (answerUses.get(a.answer) ?? 0) + 1);

for (const a of articles) {
  a.category = categoryFor(a);
  a.updatedAt = CONTENT_UPDATED_AT;
  a.answerShared = (answerUses.get(a.answer) ?? 0) > 1;
  for (const s of a.sections) {
    s.shared = s.blocks.every((b) => (seen.get(key(blockText(b))) ?? 0) > 1);
  }
  a.faqShared = a.faq.length > 0 && a.faq.every((f) => (seen.get(key(f.a)) ?? 0) > 1);
  // Meta description: prefer text unique to this page. The first document has
  // unique answers and shared bodies; the notarial document is the reverse.
  const firstUniqueParagraph = a.sections
    .filter((s) => !s.shared)
    .flatMap((s) => s.blocks)
    .find((b) => b.type === 'p' && b.text.length > 60);
  a.description = a.answerShared && firstUniqueParagraph
    ? firstUniqueParagraph.text
    : a.answer;

  a.uniqueWords =
    (a.answerShared ? 0 : a.answer.split(/\s+/).filter(Boolean).length) +
    a.sections
      .filter((s) => !s.shared)
      .reduce((n, s) => n + s.blocks.reduce((m, b) => m + blockText(b).split(/\s+/).length, 0), 0);
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
for (const a of articles) {
  const name = `${String(a.order + 1).padStart(3, '0')}-${a.slug}.json`;
  fs.writeFileSync(path.join(OUT_DIR, name), JSON.stringify(a, null, 2) + '\n', 'utf8');
}

// Site-wide reference data taken from the document preamble.
const rulings = paras.slice(14, 17).map((p) => tidy(p.text)).filter(Boolean);
const unlinked = [...new Set(articles.flatMap((a) => a.namedSources))].filter((l) => !resolveSource(l));
fs.writeFileSync(
  path.join(ROOT, 'content', 'site.json'),
  JSON.stringify({ officialSources: OFFICIAL_SOURCES, rulings, sourcesWithoutVerifiedUrl: unlinked }, null, 2) + '\n',
  'utf8',
);

// A topic must have exactly one canonical page. Where a hub or an anchor
// article already owns a slug, the knowledge-centre category points at that
// page instead of generating a near-identical listing at a second URL.
const hubSlugs = new Set(buildHubs(paras).map((h) => h.slug));
const articlePaths = new Set(articles.map((a) => a.path));
fs.writeFileSync(
  path.join(ROOT, 'content', 'categories.json'),
  JSON.stringify(
    CATEGORIES.map(({ id, slug, title, blurb }) => {
      const ownedElsewhere = hubSlugs.has(slug) || articlePaths.has(`/${slug}/`);
      return {
        id,
        slug,
        title,
        blurb,
        path: ownedElsewhere ? `/${slug}/` : `/מרכז-הידע/${slug}/`,
        ownPage: !ownedElsewhere,
      };
    }),
    null,
    2,
  ) + '\n',
  'utf8',
);

fs.writeFileSync(
  path.join(ROOT, 'content', 'hubs.json'),
  JSON.stringify({ hubs: buildHubs(paras), objections: objectionsHubExtras(paras) }, null, 2) + '\n',
  'utf8',
);

// Client-side search index. Fetched on first interaction, not on page load.
const categoryTitle = new Map(CATEGORIES.map((c) => [c.id, c.title]));
fs.mkdirSync(path.join(ROOT, 'public'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'public', 'search-index.json'),
  JSON.stringify(
    articles.map((a) => ({
      t: a.title,
      p: a.path,
      k: a.keywords,
      c: categoryTitle.get(a.category) ?? '',
      s: a.answer.slice(0, 180),
    })),
  ),
  'utf8',
);

const dupPaths = articles.map((a) => a.path).filter((p, i, all) => all.indexOf(p) !== i);
console.log(`articles      : ${articles.length}`);
console.log(`human-edited  : ${humanised.applied} (${humanised.missing.length} still on document copy)`);
console.log(`duplicate URLs: ${dupPaths.length}`);
console.log(`missing slug  : ${articles.filter((a) => !a.slug).length}`);
console.log(`no answer     : ${articles.filter((a) => !a.answer).length}`);
console.log(`no CTA        : ${articles.filter((a) => !a.cta).length}`);
console.log('categories    :');
for (const c of CATEGORIES) {
  const n = articles.filter((a) => a.category === c.id).length;
  console.log(`  ${String(n).padStart(3)}  ${c.title}`);
}
for (const c of CLUSTERS) {
  const set = articles.filter((a) => a.cluster === c.id);
  const avg = Math.round(set.reduce((n, a) => n + a.uniqueWords, 0) / set.length);
  console.log(`  ${c.id.padEnd(11)} ${String(set.length).padStart(3)} articles, ~${avg} unique words each`);
}
