import { getArticlesByCategory, getCategories, type Article } from '@/lib/content';

export interface NavChild {
  label: string;
  href: string;
  hint?: string;
}

export interface NavGroup {
  label: string;
  children: NavChild[];
}

export interface NavItem {
  label: string;
  href: string;
  /** Present on items that open a mega menu. */
  groups?: NavGroup[];
  /** Shown as the promoted panel inside the mega menu. */
  feature?: { title: string; text: string; href: string; image: string };
}

/** Top links inside a mega-menu column, chosen by cluster order (not random). */
function topOf(categoryId: string, limit: number): NavChild[] {
  return getArticlesByCategory(categoryId)
    .slice(0, limit)
    .map((a: Article) => ({ label: a.title, href: a.path }));
}

export function getPrimaryNav(): NavItem[] {
  const categories = getCategories();
  const categoryLink = (id: string): NavChild => {
    const c = categories.find((x) => x.id === id);
    return { label: c?.title ?? id, href: c?.path ?? '/מרכז-הידע/', hint: c?.blurb };
  };

  return [
    {
      label: 'עריכת צוואה',
      href: '/עריכת-צוואה/',
      groups: [
        { label: 'מדריכי יסוד', children: topOf('basics', 6) },
        { label: 'סוגי צוואות', children: topOf('will-types', 6) },
        {
          label: 'לפי קטגוריה',
          children: [categoryLink('basics'), categoryLink('will-types'), categoryLink('registrar')],
        },
      ],
      feature: {
        title: 'צוואה עד הבית',
        text: 'אין צורך להגיע למשרד. הפגישה מתקיימת במקום שנוח לכם.',
        href: '/צוואה-עד-הבית/',
        image: 'home-consultation',
      },
    },
    {
      label: 'צוואה נוטריונית',
      href: '/notarial-will/',
      groups: [
        { label: 'המדריכים', children: topOf('notarial', 6) },
        { label: 'תהליך וכשירות', children: topOf('capacity', 5) },
        { label: 'לפי קטגוריה', children: [categoryLink('notarial'), categoryLink('will-types')] },
      ],
      feature: {
        title: 'נוטריון שמגיע אליכם',
        text: 'צוואה נוטריונית בבית, בבית אבות או בדיור מוגן – בתיאום מראש.',
        href: '/notarial-will/at-home/',
        image: 'home-consultation',
      },
    },
    {
      label: 'רשם הירושה',
      href: '/רשם-הירושה/',
      groups: [
        { label: 'הליכים מול הרשם', children: topOf('registrar', 6) },
        { label: 'לאחר פטירה', children: topOf('after-death', 6) },
        { label: 'לפי קטגוריה', children: [categoryLink('registrar'), categoryLink('after-death')] },
      ],
    },
    {
      label: 'התנגדות לצוואה',
      href: '/התנגדות-לצוואה/',
      groups: [
        { label: 'עילות והליך', children: topOf('objections', 6) },
        { label: 'פסילת צוואה', children: topOf('disqualification', 6) },
        { label: 'כשירות', children: topOf('capacity', 5) },
      ],
      feature: {
        title: 'כבר הוגשה בקשה לצו קיום?',
        text: 'למועד יש חשיבות. אפשר לבדוק את מצב ההליך בוואטסאפ.',
        href: '/התנגדות-לצוואה/',
        image: 'gavel',
      },
    },
    {
      label: 'פרק ב ומשפחה',
      href: '/פרק-ב/',
      groups: [
        { label: 'פרק ב', children: topOf('blended', 6) },
        { label: 'ידועים בציבור', children: topOf('common-law', 5) },
        { label: 'דירות ונכסים', children: topOf('property', 5) },
      ],
    },
    { label: 'מרכז הידע', href: '/מרכז-הידע/' },
    { label: 'פסקי דין', href: '/חדשות-ופסקי-דין/' },
    { label: 'אודות', href: '/אודות/' },
    { label: 'צור קשר', href: '/צור-קשר/' },
  ];
}

export interface FooterColumn {
  title: string;
  links: NavChild[];
}

export function getFooterColumns(): FooterColumn[] {
  const categories = getCategories();
  const byId = (id: string) => categories.find((c) => c.id === id);
  const link = (id: string): NavChild => {
    const c = byId(id);
    return { label: c?.title ?? id, href: c?.path ?? '/מרכז-הידע/' };
  };

  return [
    {
      title: 'נושאים מרכזיים',
      links: [
        { label: 'צוואה נוטריונית', href: '/notarial-will/' },
        { label: 'צוואה נוטריונית עד הבית', href: '/notarial-will/at-home/' },
        { label: 'איך עושים צוואה בישראל', href: '/איך-עושים-צוואה-בישראל/' },
        { label: 'צוואה הדדית', href: '/צוואה-הדדית/' },
        { label: 'צוואה עד הבית', href: '/צוואה-עד-הבית/' },
        { label: 'הפקדת צוואה', href: '/הפקדת-צוואה-אצל-רשם-הירושה/' },
        { label: 'צו קיום צוואה', href: '/צו-קיום-צוואה/' },
        { label: 'התנגדות לצוואה', href: '/התנגדות-לצוואה/' },
      ],
    },
    {
      title: 'מידע שימושי',
      links: [
        link('capacity'),
        link('blended'),
        link('property'),
        link('after-death'),
        { label: 'שאלות ותשובות', href: '/שאלות-צוואה/' },
        { label: 'חדשות ופסקי דין', href: '/חדשות-ופסקי-דין/' },
        { label: 'מרכז הידע', href: '/מרכז-הידע/' },
      ],
    },
  ];
}

export const LEGAL_LINKS: NavChild[] = [
  { label: 'אודות', href: '/אודות/' },
  { label: 'צור קשר', href: '/צור-קשר/' },
  { label: 'מדיניות פרטיות', href: '/מדיניות-פרטיות/' },
  { label: 'תנאי שימוש', href: '/תנאי-שימוש/' },
  { label: 'הצהרה משפטית', href: '/הצהרה-משפטית/' },
  { label: 'נגישות', href: '/נגישות/' },
  { label: 'מפת אתר', href: '/מפת-אתר/' },
];
