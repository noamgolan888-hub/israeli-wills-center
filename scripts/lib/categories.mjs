// Knowledge-centre categories. Each article is assigned to exactly one, by the
// first matching rule, so the mapping is deterministic and reviewable.
// `slug` is the URL segment under /מרכז-הידע/.

export const CATEGORIES = [
  {
    id: 'notarial',
    slug: 'notarial-will',
    title: 'צוואה נוטריונית',
    blurb: 'צוואה בפני נוטריון: התהליך, היתרונות, כשירות והפקדה.',
    match: (a) => a.cluster === 'notarial',
  },
  {
    id: 'capacity',
    slug: 'כשירות',
    title: 'כשירות וצלילות דעת',
    blurb: 'דמנציה, אשפוז, חוות דעת רפואית ואפוטרופסות.',
    match: (a) => /כשירות|דמנציה|צלילות|אפוטרופוס|רופא|תרופות|רפואי/.test(a.title),
  },
  {
    id: 'common-law',
    slug: 'ידועים-בציבור',
    title: 'ידועים בציבור',
    blurb: 'הכרה, הוכחה לאחר פטירה וזכויות בדירה.',
    match: (a) => /ידוע(ים)? בציבור/.test(a.title),
  },
  {
    id: 'digital',
    slug: 'נכסים-דיגיטליים',
    title: 'נכסים דיגיטליים',
    blurb: 'חשבונות, ארנקים דיגיטליים ומידע מקוון.',
    match: (a) => /דיגיטלי|מקוון|אינטרנט/.test(a.title),
  },
  {
    id: 'home-visit',
    slug: 'צוואה-עד-הבית',
    title: 'צוואה עד הבית',
    blurb: 'פגישה בבית, בבית אבות או בדיור מוגן.',
    match: (a) => /עד הבית|בבית$|ניידות/.test(a.title),
  },
  {
    id: 'nursing-home',
    slug: 'בית-אבות-ובית-חולים',
    title: 'בית אבות ובית חולים',
    blurb: 'עריכת צוואה במוסד סיעודי או בזמן אשפוז.',
    match: (a) => /בית אבות|בית חולים|דיור מוגן|סיעוד/.test(a.title),
  },
  {
    id: 'objections',
    slug: 'התנגדות-לצוואה',
    title: 'התנגדות לצוואה',
    blurb: 'עילות, מועדים, ראיות ומה נבדק בבית המשפט.',
    match: (a) => a.cluster === 'objections' && !/זיוף|פגמים|נטל|מומחה|כתב יד|עדים|סתירות/.test(a.title),
  },
  {
    id: 'disqualification',
    slug: 'פסילת-צוואה',
    title: 'פסילת צוואה',
    blurb: 'זיוף חתימה, פגמים צורניים, נטל ההוכחה ומומחים.',
    match: (a) => a.cluster === 'objections',
  },
  {
    id: 'blended',
    slug: 'פרק-ב',
    title: 'פרק ב ומשפחות מורכבות',
    blurb: 'ילדים מנישואים קודמים, הסכם ממון וזכות מגורים.',
    match: (a) => a.cluster === 'blended',
  },
  {
    id: 'property',
    slug: 'דירות-ונכסים',
    title: 'דירות ונכסים',
    blurb: 'דירה בצוואה, זכות מגורים, מתנות ורכוש.',
    match: (a) => /דירה|נכס|רכוש|מתנ|טאבו|בעלות|מגורים/.test(a.title),
  },
  {
    id: 'registrar',
    slug: 'רשם-הירושה',
    title: 'רשם הירושה',
    blurb: 'הפקדת צוואה, צו קיום, סטטוס בקשות ומגן יורשים.',
    match: (a) => /הפקד|רשם|צו קיום|בקשה|מגן יורשים|סטטוס/.test(a.title),
  },
  {
    id: 'after-death',
    slug: 'לאחר-פטירה',
    title: 'לאחר פטירה',
    blurb: 'עיזבון, חובות, בנקים, הסתלקות וניהול העיזבון.',
    match: (a) => /פטיר|עיזבון|ירוש|חובות|בנק|עסק|הסתלק/.test(a.title),
  },
  {
    id: 'will-types',
    slug: 'סוגי-צוואות',
    title: 'סוגי צוואות',
    blurb: 'צוואה הדדית, בעדים, בכתב יד ובפני נוטריון.',
    match: (a) => /הדדית|בעדים|בכתב יד|נוטריון|סוג/.test(a.title),
  },
  {
    id: 'basics',
    slug: 'יסודות-הצוואה',
    title: 'יסודות הצוואה',
    blurb: 'איך עורכים צוואה, מה חשוב לכלול וכמה זה עולה.',
    match: () => true, // catch-all, must stay last
  },
];

export function categoryFor(article) {
  const hit = CATEGORIES.find((c) => c.match(article));
  return (hit ?? CATEGORIES[CATEGORIES.length - 1]).id;
}
