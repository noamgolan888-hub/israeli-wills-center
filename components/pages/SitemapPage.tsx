import Link from 'next/link';
import { getAllArticles, getCategories, getHubs } from '@/lib/content';
import { breadcrumbSchema, JsonLd, webPageSchema } from '@/lib/schema';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { Breadcrumbs } from '@/components/article/parts';
import { LEGAL_LINKS } from '@/lib/navigation';
import styles from './SitemapPage.module.css';

/** Human-readable site map. The machine-readable one lives at /sitemap.xml. */
export function SitemapPage() {
  const articles = getAllArticles();
  const categories = getCategories();
  const hubs = getHubs();
  const crumbs = [
    { label: 'ראשי', href: '/' },
    { label: 'מפת אתר', href: '/מפת-אתר/' },
  ];

  const groups = [
    {
      title: 'עמודים ראשיים',
      links: [
        { label: 'ראשי', href: '/' },
        ...hubs.map((h) => ({ label: h.title, href: `/${h.slug}/` })),
        { label: 'מרכז הידע', href: '/מרכז-הידע/' },
        { label: 'חיפוש באתר', href: '/חיפוש/' },
        ...LEGAL_LINKS,
      ],
    },
    {
      title: 'קטגוריות',
      links: categories.map((c) => ({ label: c.title, href: c.path })),
    },
    {
      title: 'מדריכי העוגן',
      links: articles.filter((a) => a.cluster === 'anchor').map((a) => ({ label: a.title, href: a.path })),
    },
    {
      title: 'שאלות ותשובות',
      links: articles.filter((a) => a.cluster === 'longtail').map((a) => ({ label: a.title, href: a.path })),
    },
    {
      title: 'התנגדות לצוואה',
      links: articles.filter((a) => a.cluster === 'objections').map((a) => ({ label: a.title, href: a.path })),
    },
    {
      title: 'פרק ב ומשפחות מורכבות',
      links: articles.filter((a) => a.cluster === 'blended').map((a) => ({ label: a.title, href: a.path })),
    },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            title: 'מפת אתר',
            description: `כל העמודים באתר: ${articles.length} מאמרים, ${categories.length} קטגוריות ועמודי מידע.`,
            path: '/מפת-אתר/',
          }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero
        title="מפת אתר"
        lead={`${articles.length} מאמרים, ${categories.length} קטגוריות וכל עמודי המידע במקום אחד.`}
        image="tel-aviv"
      />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <Section>
        <div className={styles.groups}>
          {groups.map((group) => (
            <section key={group.title} className={styles.group}>
              <h2 className={styles.groupTitle}>
                {group.title} <span className={styles.count}>({group.links.length})</span>
              </h2>
              <ul className={styles.links}>
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
