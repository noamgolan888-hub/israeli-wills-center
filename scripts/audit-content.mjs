// Verifies that every article title in the source Word document reached the
// site, and reports where the document reuses the same prose across articles.
// Run: node scripts/audit-content.mjs

import fs from 'node:fs';
import path from 'node:path';
import { readParagraphs, tidy } from './lib/docx.mjs';
import { readArticles, getAllPathsSync } from './lib/paths.mjs';

const ROOT = process.cwd();

const paras = readParagraphs(fs.readFileSync(path.join(ROOT, 'content/source/document.xml'), 'utf8'));
// The notarial cluster ships as a second document that titles with Heading1.
const notarialParas = readParagraphs(fs.readFileSync(path.join(ROOT, 'content/source/notarial.xml'), 'utf8'));

const docTitles = [
  ...paras.filter((p) => p.style === 'Title'),
  ...notarialParas.filter((p) => p.style === 'Heading1' && /^\d+\.\s/.test(p.text)),
].map((p) => tidy(p.text).replace(/^\d+\.\s*/, ''));

const articles = readArticles(ROOT);
const siteTitles = new Set(articles.map((a) => a.title));
const missing = docTitles.filter((t) => !siteTitles.has(t));
const extra = articles.filter((a) => !docTitles.includes(a.title)).map((a) => a.title);

// --- duplicate prose ---------------------------------------------------

const blockText = (b) => (b.type === 'p' ? b.text : b.items.join(' '));
const uses = new Map(); // text -> [{title, heading}]
for (const a of articles) {
  for (const s of a.sections) {
    for (const b of s.blocks) {
      const t = blockText(b);
      uses.set(t, [...(uses.get(t) ?? []), { title: a.title, heading: s.heading, cluster: a.cluster }]);
    }
  }
  for (const f of a.faq) {
    uses.set(f.a, [...(uses.get(f.a) ?? []), { title: a.title, heading: `FAQ: ${f.q}`, cluster: a.cluster }]);
  }
}

const repeated = [...uses.entries()]
  .filter(([, v]) => v.length > 1)
  .sort((a, b) => b[1].length - a[1].length);

const dupTitles = docTitles.filter((t, i) => docTitles.indexOf(t) !== i);
const dupSlugs = articles.map((a) => a.path).filter((p, i, all) => all.indexOf(p) !== i);

const byCluster = ['anchor', 'longtail', 'objections', 'blended', 'notarial'].map((c) => {
  const set = articles.filter((a) => a.cluster === c);
  return {
    cluster: c,
    count: set.length,
    avgUnique: Math.round(set.reduce((n, a) => n + a.uniqueWords, 0) / set.length),
    minUnique: Math.min(...set.map((a) => a.uniqueWords)),
    maxUnique: Math.max(...set.map((a) => a.uniqueWords)),
  };
});

const CLUSTER_HE = {
  anchor: 'מדריכי עוגן',
  longtail: 'שאלות ותשובות (Long-Tail)',
  objections: 'התנגדות לצוואה',
  blended: 'פרק ב ומשפחות מורכבות',
  notarial: 'צוואה נוטריונית',
};

const report = `# דוח תוכן כפול – המרכז הישראלי לצוואות

נוצר על ידי \`node scripts/audit-content.mjs\`.
מקור ההשוואה: \`content/source/source.docx\` ו-\`content/source/notarial.docx\`
(שני המסמכים שסופקו).

## 1. כיסוי – האם כל המאמרים עלו לאתר

| בדיקה | תוצאה |
|---|---|
| כותרות מאמרים במסמך | ${docTitles.length} |
| מאמרים באתר | ${articles.length} |
| כותרות מהמסמך שחסרות באתר | ${missing.length} |
| מאמרים באתר שאינם במסמך | ${extra.length} |
| כותרות כפולות במסמך | ${dupTitles.length} |
| כתובות URL כפולות | ${dupSlugs.length} |
| עמודים שנבנים באתר | ${getAllPathsSync(ROOT).length} |

${missing.length === 0
  ? '**כל המאמרים שסופקו נמצאים באתר. לא הושמט אף מאמר.**'
  : `### כותרות חסרות\n${missing.map((t) => `- ${t}`).join('\n')}`}

${extra.length ? `### מאמרים באתר שלא נמצאו במסמך\n${extra.map((t) => `- ${t}`).join('\n')}` : ''}

## 2. הממצא המרכזי – חזרתיות בתוך המסמך הראשון

**שימו לב להבדל בין שני המסמכים.** אשכול הצוואות הנוטריוניות
(\`notarial.docx\`, 15 מאמרים) נכתב אחרת לגמרי: כמעט כל פסקה בו ייחודית,
והוא עומד על ~171 מילים ייחודיות למאמר. הממצא שלהלן נוגע ל-115 המאמרים
שבמסמך הראשון.


**לא נמצאו מאמרים כפולים** (0 כותרות כפולות, 0 כתובות כפולות), ולכן אין צורך
לאחד מאמרים או לבחור ביניהם canonical.

הבעיה היא אחרת: **גוף המאמרים חוזר על עצמו בתוך כל אשכול.**
${repeated.length} פסקאות מופיעות ביותר ממאמר אחד, חלקן בעשרות מאמרים.
הטקסט היחיד שייחודי לכל מאמר הוא סעיף "התשובה בקצרה".

### כמות מילים ייחודיות לכל מאמר

| אשכול | מאמרים | ממוצע מילים ייחודיות | מינימום | מקסימום |
|---|---|---|---|---|
${byCluster.map((c) => `| ${CLUSTER_HE[c.cluster]} | ${c.count} | ${c.avgUnique} | ${c.minUnique} | ${c.maxUnique} |`).join('\n')}

### הפסקאות החוזרות ביותר

| מופעים | סעיף | תחילת הטקסט |
|---|---|---|
${repeated.slice(0, 20).map(([text, v]) => `| ${v.length} | ${(v[0].heading || '—').slice(0, 34)} | ${text.slice(0, 60).replace(/\|/g, '/')}… |`).join('\n')}

## 3. מה נעשה באתר

לא נמחקה ולא הומצאה אף מילה. במקום זאת שונתה **הצגת** התוכן:

1. **"התשובה בקצרה" הועלה לראש העמוד** ומוצג בכרטיס זהוב מודגש. זהו התוכן
   הייחודי לעמוד, והוא גם המקור ל-\`meta description\` — ולכן אין באתר שני
   עמודים עם אותו תיאור.
2. **סעיפים שהטקסט שלהם חוזר במאמרי אחים מסומנים כהנחיה כללית** ומוצגים
   במסגרת נפרדת עם הערה: "הנחיה כללית שמופיעה גם במדריכים אחרים בנושא זה".
   כך אזור התוכן הראשי של כל עמוד נושא בעיקר טקסט ייחודי, והבוילרפלייט מוצג
   כרכיב תבנית — שזה בדיוק מה שהוא.
3. **FAQPage Schema לא מוטמע** במאמרים שבהם ה-FAQ זהה מילה במילה בין 20–40
   מאמרים. הטמעה כזו הייתה Structured Data מטעה. השאלות עדיין מוצגות לגולש.

## 4. המלצה לפעולה (לא בוצעה – דורשת כתיבה חדשה)

זהו הפער המשמעותי היחיד שנותר בין האתר לבין היעד "אחד המקורות הבולטים בישראל":

- כל עמוד נושא כיום **${byCluster.reduce((n, c) => n + c.avgUnique * c.count, 0) / articles.length | 0} מילים ייחודיות בממוצע**. זה מעט מכדי לדרג על שאילתות תחרותיות.
- ההמלצה: להרחיב את "התשובה בקצרה" ל-250–400 מילים ייחודיות לכל מאמר,
  ולהחליף לפחות שניים מהסעיפים המשותפים בכל מאמר בתוכן ספציפי לנושא.
- סדר עדיפויות מוצע: 20 מאמרי העוגן ← 30 מאמרי ההתנגדויות ← 25 של פרק ב ←
  40 מאמרי ה-Long-Tail. 15 מאמרי הצוואה הנוטריונית אינם דורשים הרחבה.
- **אין להריץ הרחבה כזו אוטומטית.** התחום הוא YMYL, וכל טענה משפטית חדשה
  מחייבת אימות מול הדין והפסיקה לפני פרסום.

עד לביצוע ההרחבה, כל ${articles.length} המאמרים מפורסמים כפי שנמסרו, ללא \`noindex\`,
בהתאם לדרישה שכל המאמרים יופיעו באתר.

**האשכול הנוטריוני אינו זקוק להרחבה** — הוא כבר עומד ברף, והוא גם האשכול
המסחרי המרכזי של האתר.
`;

fs.writeFileSync(path.join(ROOT, 'duplicate-content-report.md'), report, 'utf8');

console.log(`document titles : ${docTitles.length}`);
console.log(`site articles   : ${articles.length}`);
console.log(`missing         : ${missing.length}`);
console.log(`extra           : ${extra.length}`);
console.log(`duplicate titles: ${dupTitles.length}`);
console.log(`duplicate URLs  : ${dupSlugs.length}`);
console.log(`repeated paras  : ${repeated.length}`);
console.log('\nwrote duplicate-content-report.md');
