// Hub pages. Copy is lifted from the source document wherever the document
// supplies it (paragraph indices below), so hubs are sourced rather than
// invented. Hubs without document copy carry only the client's own service
// messaging from the brief.

/**
 * @param {{style:string,text:string}[]} paras
 * @returns {{slug:string,title:string,intro:string[],bullets:string[],
 *            clusters:string[],categories:string[],image:string|null}[]}
 */
export function buildHubs(paras) {
  const at = (i) => (paras[i] ? paras[i].text.trim() : '');
  const range = (from, to) => paras.slice(from, to).map((p) => p.text.trim()).filter(Boolean);

  return [
    {
      slug: 'עריכת-צוואה',
      title: 'עריכת צוואה',
      lead: 'כל מה שצריך לדעת לפני שעורכים צוואה, ואיך עושים את זה נכון מהפעם הראשונה.',
      intro: [],
      bullets: [],
      clusters: [],
      categories: ['basics', 'will-types', 'home-visit'],
      image: 'signing-will',
    },
    {
      slug: 'סוגי-צוואות',
      title: 'סוגי צוואות',
      lead: 'צוואה בעדים, בכתב יד, בפני רשות ובפני נוטריון – ההבדלים ומתי כל אחת מתאימה.',
      intro: [],
      bullets: [],
      clusters: [],
      categories: ['will-types'],
      image: 'couple-documents',
    },
    {
      slug: 'רשם-הירושה',
      title: 'רשם הירושה',
      lead: 'הפקדת צוואה, בקשה לצו קיום צוואה, מעקב אחר הליכים ושירות מגן יורשים.',
      intro: [],
      bullets: [],
      clusters: [],
      categories: ['registrar'],
      image: 'legal-documents',
    },
    {
      slug: 'לאחר-פטירה',
      title: 'לאחר פטירה',
      lead: 'מה עושים אחרי הפטירה: צו קיום, עיזבון, בנקים, חובות וניהול הרכוש.',
      intro: [],
      bullets: [],
      clusters: [],
      categories: ['after-death'],
      image: 'inheritance-dispute',
    },
    {
      slug: 'שאלות-צוואה',
      title: 'שאלות ותשובות על צוואות',
      lead: 'תשובות קצרות וברורות לשאלות הנפוצות ביותר על צוואות וירושה.',
      // Paragraph 601 is an internal note from the writer to the client
      // ("בשלב הזה הוספתי גם תוכן..."), so it is deliberately not published.
      intro: [],
      bullets: [],
      clusters: ['longtail'],
      categories: [],
      image: 'laptop-phone',
    },
    {
      slug: 'פרק-ב',
      title: 'פרק ב ומשפחות מורכבות',
      lead: 'צוואה כשיש בן או בת זוג חדשים, ילדים מקשר קודם, דירה משותפת והסכם ממון.',
      // 2456 is internal cluster strategy and stays unpublished; 2458-2461 are
      // the document's factual "נקודות סמכותיות" and are shown.
      intro: [],
      bullets: range(2458, 2462),
      clusters: ['blended'],
      categories: [],
      image: 'family-table',
    },
  ];
}

/** Extra copy the document supplies for the objections anchor article page. */
export function objectionsHubExtras(paras) {
  const text = (i) => (paras[i] ? paras[i].text.trim() : '');
  // 1551 is the public-facing guide description; 1552 is internal SEO strategy
  // and is not published. 1554-1558 are factual procedure points.
  return {
    lead: text(1551),
    proceduralFacts: paras.slice(1554, 1559).map((p) => p.text.trim()).filter(Boolean),
  };
}
