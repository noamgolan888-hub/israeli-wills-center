// Fetches every page from a running server and audits the delivered HTML.
// This checks the real output rather than the source, so it catches broken
// links, duplicate metadata and missing alt text as a visitor would see them.
//
//   npm run start          # in one terminal
//   node scripts/audit-seo.mjs [baseUrl]

import fs from 'node:fs';
import path from 'node:path';
import { getAllPathsSync } from './lib/paths.mjs';

const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const ROOT = process.cwd();

const text = (html, re) => re.exec(html)?.[1]?.trim() ?? '';
const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d));

function analyse(url, html) {
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, '').trim()));
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)];
  const missingAlt = imgs.filter((m) => !/\balt\s*=/.test(m[0]));
  const emptyAlt = imgs.filter((m) => /\balt\s*=\s*(""|'')/.test(m[0]));
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupIds = ids.filter((v, i) => ids.indexOf(v) !== i);

  const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
    .map((m) => decode(m[1]))
    .filter((h) => h.startsWith('/'));

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((m) => {
      try {
        const parsed = JSON.parse(m[1]);
        return Array.isArray(parsed) ? parsed : [parsed];
      } catch {
        return [{ '@type': 'INVALID_JSON' }];
      }
    })
    .map((s) => s['@type']);

  return {
    url,
    title: decode(text(html, /<title>([\s\S]*?)<\/title>/)),
    description: decode(text(html, /<meta name="description" content="([^"]*)"/)),
    canonical: decode(text(html, /<link rel="canonical" href="([^"]*)"/)),
    og: /property="og:title"/.test(html),
    twitter: /name="twitter:card"/.test(html),
    h1Count: h1.length,
    h1: h1[0] ?? '',
    imgCount: imgs.length,
    missingAlt: missingAlt.length,
    emptyAlt: emptyAlt.length,
    dupIds: [...new Set(dupIds)],
    links: [...new Set(links)],
    schemas,
    lorem: /lorem ipsum/i.test(html),
    // Names and numbers from the reference template must not survive anywhere.
    notariz: /notariz/i.test(html),
    refPhone: /\+62\)?\s?81\s?157\s?5891|62811575891/.test(html),
    bytes: Buffer.byteLength(html),
  };
}

const paths = getAllPathsSync(ROOT);
console.log(`auditing ${paths.length} pages at ${BASE} …`);

const pages = [];
for (const p of paths) {
  const res = await fetch(BASE + encodeURI(p));
  if (!res.ok) {
    pages.push({ url: p, status: res.status, error: true });
    continue;
  }
  pages.push({ ...analyse(p, await res.text()), status: res.status });
}

// ------------------------------------------------------------------ checks

const known = new Set(paths);
const ok = pages.filter((p) => !p.error);
const byTitle = new Map();
const byDesc = new Map();
for (const p of ok) {
  byTitle.set(p.title, [...(byTitle.get(p.title) ?? []), p.url]);
  byDesc.set(p.description, [...(byDesc.get(p.description) ?? []), p.url]);
}

const dupTitles = [...byTitle].filter(([, v]) => v.length > 1);
const dupDescs = [...byDesc].filter(([t, v]) => t && v.length > 1);
const missingH1 = ok.filter((p) => p.h1Count !== 1);
const missingDesc = ok.filter((p) => !p.description);
const missingCanonical = ok.filter((p) => !p.canonical);
// The document's "Title SEO" values already end with the site name; guard
// against the layout template appending it a second time.
const BRAND = 'המרכז הישראלי לצוואות';
const doubledBrand = ok.filter((p) => p.title.split(BRAND).length - 1 > 1);
const longTitles = ok.filter((p) => p.title.length > 62);
const withMissingAlt = ok.filter((p) => p.missingAlt > 0);
const withDupIds = ok.filter((p) => p.dupIds.length > 0);

const brokenLinks = new Map();
const inboundCount = new Map(paths.map((p) => [p, 0]));
for (const p of ok) {
  for (const href of p.links) {
    const clean = href.split('#')[0].split('?')[0];
    if (!clean || clean.startsWith('//')) continue;
    const normal = clean.endsWith('/') ? clean : `${clean}/`;
    if (known.has(normal)) {
      if (normal !== p.url) inboundCount.set(normal, (inboundCount.get(normal) ?? 0) + 1);
    } else if (!/^\/(images|search-index|sitemap|robots|rss|api)/.test(clean)) {
      brokenLinks.set(normal, [...(brokenLinks.get(normal) ?? []), p.url]);
    }
  }
}
const orphans = [...inboundCount].filter(([u, n]) => n === 0 && u !== '/');

const sitemapXml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].length;
const robotsOk = (await fetch(`${BASE}/robots.txt`)).ok;
const rssOk = (await fetch(`${BASE}/rss.xml`)).ok;

const schemaCount = ok.flatMap((p) => p.schemas).reduce((acc, t) => {
  acc[t] = (acc[t] ?? 0) + 1;
  return acc;
}, {});

const list = (rows, empty = 'אין.') => (rows.length ? rows.join('\n') : empty);

const report = `# SEO Audit – המרכז הישראלי לצוואות

נוצר אוטומטית על ידי \`node scripts/audit-seo.mjs\` מול השרת הבנוי.
הבדיקה מנתחת את ה-HTML שנשלח בפועל לגולש, לא את קוד המקור.

תאריך הרצה: ${new Date().toISOString().slice(0, 10)}

## סיכום

| בדיקה | תוצאה |
|---|---|
| עמודים שנבדקו | ${pages.length} |
| עמודים שהחזירו שגיאה | ${pages.filter((p) => p.error).length} |
| מאמרים | ${paths.filter((p) => p.split('/').filter(Boolean).length >= 1 && !/^\/(מרכז-הידע|חיפוש|צור-קשר|אודות|מפת-אתר|מדיניות-פרטיות|תנאי-שימוש|הצהרה-משפטית|נגישות)\//.test(p)).length - 6} |
| Title כפולים | ${dupTitles.length} |
| Meta description כפולים | ${dupDescs.length} |
| עמודים ללא H1 יחיד | ${missingH1.length} |
| עמודים ללא meta description | ${missingDesc.length} |
| עמודים ללא canonical | ${missingCanonical.length} |
| Title עם שם המותג פעמיים | ${doubledBrand.length} |
| Title ארוך מ-62 תווים | ${longTitles.length} |
| תמונות ללא ALT | ${ok.reduce((n, p) => n + p.missingAlt, 0)} |
| מזהי DOM כפולים | ${withDupIds.length} |
| קישורים פנימיים שבורים | ${brokenLinks.size} |
| עמודים ללא קישור נכנס | ${orphans.length} |
| Lorem Ipsum | ${ok.some((p) => p.lorem) ? 'נמצא!' : 'לא נמצא'} |
| שאריות מהתבנית ("Notariz") | ${ok.some((p) => p.notariz) ? 'נמצא!' : 'לא נמצא'} |
| טלפון מאתר הרפרנס | ${ok.some((p) => p.refPhone) ? 'נמצא!' : 'לא נמצא'} |
| OpenGraph | ${ok.filter((p) => p.og).length}/${ok.length} |
| Twitter card | ${ok.filter((p) => p.twitter).length}/${ok.length} |
| sitemap.xml | ${sitemapUrls} כתובות |
| robots.txt | ${robotsOk ? 'תקין' : 'חסר'} |
| rss.xml | ${rssOk ? 'תקין' : 'חסר'} |

## Structured Data

${Object.entries(schemaCount).map(([t, n]) => `- \`${t}\` – ${n} עמודים`).join('\n')}

FAQPage מוטמע רק במקומות שבהם השאלות והתשובות מוצגות לגולש ואינן חוזרות
מילה במילה בעשרות עמודי אחים. ראו \`duplicate-content-report.md\`.

## Title כפולים

${list(dupTitles.map(([t, urls]) => `- "${t}"\n${urls.map((u) => `  - ${u}`).join('\n')}`))}

## Meta description כפולים

${list(dupDescs.map(([t, urls]) => `- "${t.slice(0, 70)}…"\n${urls.map((u) => `  - ${u}`).join('\n')}`))}

## עמודים ללא H1 יחיד

${list(missingH1.map((p) => `- ${p.url} (${p.h1Count} כותרות H1)`))}

## עמודים ללא meta description

${list(missingDesc.map((p) => `- ${p.url}`))}

## Title עם שם המותג פעמיים

${list(doubledBrand.map((p) => `- ${p.url} – "${p.title}"`))}

## Title ארוך מ-62 תווים

עלול להיחתך בתוצאות החיפוש.

${list(longTitles.map((p) => `- ${p.url} (${p.title.length} תווים)`))}

## עמודים ללא canonical

${list(missingCanonical.map((p) => `- ${p.url}`))}

## תמונות ללא ALT

${list(withMissingAlt.map((p) => `- ${p.url} – ${p.missingAlt} מתוך ${p.imgCount}`))}

תמונות דקורטיביות נושאות \`alt=""\` במכוון (${ok.reduce((n, p) => n + p.emptyAlt, 0)} מופעים),
כדי שקוראי מסך ידלגו עליהן.

## מזהי DOM כפולים

${list(withDupIds.map((p) => `- ${p.url} – ${p.dupIds.join(', ')}`))}

## קישורים פנימיים שבורים

${list([...brokenLinks].map(([href, from]) => `- \`${href}\` (מקושר מ-${from.length} עמודים, לדוגמה ${from[0]})`))}

## עמודים ללא קישור נכנס

${list(orphans.map(([u]) => `- ${u}`))}

## עמודים שהחזירו שגיאה

${list(pages.filter((p) => p.error).map((p) => `- ${p.url} – HTTP ${p.status}`))}
`;

fs.writeFileSync(path.join(ROOT, 'SEO-AUDIT.md'), report, 'utf8');

console.log(`\npages         : ${pages.length} (${pages.filter((p) => p.error).length} errors)`);
console.log(`dup titles    : ${dupTitles.length}`);
console.log(`dup descs     : ${dupDescs.length}`);
console.log(`bad H1        : ${missingH1.length}`);
console.log(`missing desc  : ${missingDesc.length}`);
console.log(`missing canon : ${missingCanonical.length}`);
console.log(`doubled brand : ${doubledBrand.length}`);
console.log(`long titles   : ${longTitles.length}`);
console.log(`missing alt   : ${ok.reduce((n, p) => n + p.missingAlt, 0)}`);
console.log(`dup DOM ids   : ${withDupIds.length}`);
console.log(`broken links  : ${brokenLinks.size}`);
console.log(`orphan pages  : ${orphans.length}`);
console.log(`sitemap urls  : ${sitemapUrls}`);
console.log('\nwrote SEO-AUDIT.md');
