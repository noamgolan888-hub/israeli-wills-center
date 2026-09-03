// Produces IMAGE-MAP.md: what every image is, where it is used, its alt text,
// dimensions and formats — plus what was rejected and why.
// Run: node scripts/audit-images.mjs

import fs from 'node:fs';
import path from 'node:path';
import { readArticles } from './lib/paths.mjs';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public', 'images');

const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'images.json'), 'utf8'));
const report = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'images-report.json'), 'utf8'));
const articles = readArticles(ROOT);
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'categories.json'), 'utf8'));
const { hubs } = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'hubs.json'), 'utf8'));

// Re-implements lib/imageMapping.ts so the report reflects real assignments.
const POOLS = {
  basics: ['signing-will', 'home-consultation', 'couple-documents', 'consultation-two-women', 'lawyer-senior-woman'],
  'will-types': ['couple-documents', 'signing-will', 'couple-60', 'consultation-two-women'],
  registrar: ['legal-documents', 'will-and-house', 'signing-will'],
  'after-death': ['inheritance-dispute', 'legal-documents', 'will-and-house', 'house-keys'],
  objections: ['inheritance-dispute', 'gavel', 'legal-documents', 'law-books'],
  disqualification: ['gavel', 'law-books', 'legal-documents', 'inheritance-dispute'],
  capacity: ['doctor-senior-man', 'medical-form', 'caregiver-senior-woman', 'hospital-room'],
  'nursing-home': ['nursing-home-care', 'meeting-at-nursing-home', 'hospital-room', 'caregiver-senior-woman'],
  'home-visit': ['meeting-at-home', 'home-consultation', 'meeting-at-cafe'],
  blended: ['family-table', 'parents-children', 'couple-portrait', 'couple-60'],
  'common-law': ['couple-portrait', 'couple-60', 'family-table'],
  property: ['house-keys', 'will-and-house', 'apartment-building', 'israeli-living-room', 'city-property'],
  digital: ['digital-assets-phone', 'laptop-phone', 'cyber-cloud'],
};

// Fixed placements outside the per-article mapping.
const FIXED = {
  'hero-family': ['/ (Hero ראשי)'],
  'couple-documents': ['/ (למה צריך צוואה)'],
  'signing-will': ['/ (למה צריך צוואה – תמונת היסט)'],
  'meeting-at-home': ['/ (פגישה במקום שנוח לכם)', 'תפריט: עריכת צוואה'],
  'meeting-at-nursing-home': ['/ (פגישה במקום שנוח לכם)'],
  'meeting-at-cafe': ['/ (פגישה במקום שנוח לכם)'],
  'consultation-two-women': ['/ (אודות המרכז)', '/מרכז-הידע/', '/אודות/'],
  'family-table': ['/אודות/ (Hero)'],
  'home-consultation': ['/צור-קשר/ (Hero)'],
  'legal-documents': ['תפריט: התנגדות לצוואה'],
  'tel-aviv': ['/מפת-אתר/ (Hero)'],
};

const usage = new Map(images.map((i) => [i.id, [...(FIXED[i.id] ?? [])]]));

for (const a of articles) {
  if (a.cluster === 'longtail') continue;
  const pool = POOLS[a.category];
  const within = articles.filter((x) => x.category === a.category).findIndex((x) => x.path === a.path);
  const id = pool && pool.length ? pool[within % pool.length] : 'signing-will';
  usage.set(id, [...(usage.get(id) ?? []), a.path]);
}
for (const c of categories.filter((x) => x.ownPage)) {
  const id = POOLS[c.id]?.[0] ?? 'signing-will';
  usage.set(id, [...(usage.get(id) ?? []), `${c.path} (Hero קטגוריה)`]);
}
for (const h of hubs.filter((x) => x.image)) {
  usage.set(h.image, [...(usage.get(h.image) ?? []), `/${h.slug}/ (Hero רכזת)`]);
}

const files = fs.readdirSync(OUT);
const bytesFor = (id) =>
  files.filter((f) => f.startsWith(`${id}-`)).reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);

const rejected = report.filter((r) => r.status === 'rejected');
const totalBytes = files.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0);

const RESERVE_NOTE = [
  '',
  '',
  'תמונות אלה עובדו ומוכנות לשימוש אך אינן משובצות כרגע. הן נשמרות כרזרבה',
  'לעמודים חדשים, ולא שובצו בכוח רק כדי למלא מקום.',
].join('\n');

const rows = images
  .map((img) => {
    const used = usage.get(img.id) ?? [];
    const src = report.find((r) => r.id === img.id);
    return { img, used, src };
  })
  .sort((a, b) => a.img.category.localeCompare(b.img.category, 'he'));

const md = `# מפת תמונות – המרכז הישראלי לצוואות

נוצר על ידי \`node scripts/audit-images.mjs\`.
מקור: \`content/source/images/\` (חבילת התמונות שסופקה).
פלט: \`public/images/\` – AVIF + WebP + JPEG בכמה רוחבים.

## סיכום

| נתון | ערך |
|---|---|
| קבצי מקור בחבילה | ${report.length} |
| תמונות שנבנו לאתר | ${images.length} |
| תמונות שנפסלו | ${rejected.length} |
| קבצים שנוצרו | ${files.length} |
| משקל כולל | ${(totalBytes / 1024 / 1024).toFixed(2)} MB |
| תמונות ללא שימוש (רזרבה) | ${rows.filter((r) => r.used.length === 0).length} |

## איכות המקור – מגבלה שחשוב להכיר

הרוחב המרבי בחבילה שסופקה הוא **900px** (רוב הקבצים 700px). לכן:

- לא מיוצרות נגזרות מעבר ל-1.35 מרוחב המקור, כדי לא להציג הגדלה מטושטשת.
- ה-Hero בעמוד הבית משתמש ב-overlay כהה חזק (\`#111\` ב-78–94%) שנושא את
  הניגודיות ומסווה את רכות התמונה בפריסה רחבה.
- אם יתקבלו בעתיד קבצי מקור ברזולוציה גבוהה, יש להחליף אותם ב-\`content/source/images/\`
  ולהריץ \`npm run images\` — לא נדרש שינוי קוד.

## עיבוד שבוצע על קבצי המקור

קבצי החבילה נחתכו מגיליון מגע, ולכן רובם הכילו ריפוד לבן, פינות מעוגלות
מוטבעות ולעיתים רצועה מהתמונה השכנה. הסקריפט מזהה את גבולות התוכן ואת
הרווחים הלבנים ומחלץ רק את הפריים המבוקש.

| קובץ מקור | טיפול |
|---|---|
${report
  .filter((r) => r.status === 'ok')
  .map((r) => {
    const how = r.box && !r.panel && r.src.includes('meeting_at_home')
      ? 'חיתוך ידני – הקובץ הכיל באנר עם טקסט מוטבע ושלוש תמונות משנה'
      : r.box
        ? 'חיתוך ידני מדוד'
        : r.panel !== undefined
          ? `חילוץ פאנל ${r.panel} מתוך קולאז'`
          : 'חיתוך אוטומטי של ריפוד לבן';
    return `| \`${r.src}\` | ${how} |`;
  })
  .join('\n')}

## תמונות שנפסלו

${rejected.length
  ? rejected.map((r) => `- \`${r.src}\` — ${r.reject}`).join('\n')
  : 'אין.'}

## קטגוריות שחסרות בחבילה

באינדקס החזותי שסופק (\`00_אינדקס_חזותי_של_החבילה.png\`) מופיעות קטגוריות
שלא נכללו בקבצים בפועל (תיקייה \`08_\` חסרה לגמרי):

- רשם הירושה / מבנה ממשלתי
- נכסים בחו"ל (דרכון ומטוס)
- מסמכים וארכיון
- עסק משפחתי / חקלאות

העמודים בנושאים אלה משתמשים בתמונה קרובה מבחינה נושאית, או מוצגים ללא תמונה.

## מיפוי מלא

| מזהה | ALT | קטגוריה | מידות | פורמטים | רוחבים | משקל | שימוש |
|---|---|---|---|---|---|---|---|
${rows
  .map(({ img, used }) => {
    const kb = Math.round(bytesFor(img.id) / 1024);
    const where = used.length
      ? `${used.length} עמודים${used.length <= 3 ? `: ${used.join(', ')}` : ` (לדוגמה ${used[0]})`}`
      : '**לא בשימוש**';
    return `| \`${img.id}\` | ${img.alt} | ${img.category} | ${img.width}×${img.height} | AVIF/WebP/JPEG | ${img.widths.join(', ')} | ${kb}KB | ${where} |`;
  })
  .join('\n')}

## תמונות ברזרבה

${rows.filter((r) => r.used.length === 0).length
  ? rows
      .filter((r) => r.used.length === 0)
      .map((r) => `- \`${r.img.id}\` (${r.img.category}) – ${r.img.alt}`)
      .join('\n') + RESERVE_NOTE
  : 'אין – כל התמונות בשימוש.'}

## החלפת תמונה

1. החליפו את הקובץ ב-\`content/source/images/\` (אותו שם).
2. אם צריך פאנל אחר או חיתוך אחר, עדכנו את הרשומה ב-\`scripts/build-images.mjs\`.
3. \`npm run images\`
4. ה-ALT נערך באותה רשומה ב-\`MANIFEST\`.
`;

fs.writeFileSync(path.join(ROOT, 'IMAGE-MAP.md'), md, 'utf8');

console.log(`images built : ${images.length}`);
console.log(`rejected     : ${rejected.length}`);
console.log(`files        : ${files.length} (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`);
console.log(`unused       : ${rows.filter((r) => r.used.length === 0).length}`);
console.log('\nwrote IMAGE-MAP.md');
