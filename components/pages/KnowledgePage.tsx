import Link from 'next/link';
import { getAllArticles, getArticlesByCategory, getCategories } from '@/lib/content';
import { imageForArticle } from '@/lib/imageMapping';
import { breadcrumbSchema, JsonLd, webPageSchema } from '@/lib/schema';
import { ArticleCard, CardGrid } from '@/components/Cards';
import { CTASection } from '@/components/CTASection';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { SearchBox } from '@/components/SearchBox';
import { Breadcrumbs } from '@/components/article/parts';
import styles from './KnowledgePage.module.css';

export function KnowledgePage() {
  const categories = getCategories();
  const all = getAllArticles();
  const crumbs = [
    { label: 'ראשי', href: '/' },
    { label: 'מרכז הידע', href: '/מרכז-הידע/' },
  ];
  const featured = all.filter((a) => a.cluster === 'anchor').slice(0, 8);

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            title: 'מרכז הידע',
            description: `${all.length} מאמרים על צוואות, ירושה, התנגדויות ותכנון משפחתי.`,
            path: '/מרכז-הידע/',
          }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero
        eyebrow="מרכז הידע"
        title="כל המידע על צוואות במקום אחד"
        lead={`${all.length} מאמרים ב-${categories.length} קטגוריות: מיסודות הצוואה ועד התנגדויות, כשירות ותכנון לפרק ב.`}
        image="signing-will"
      />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <Section title="חיפוש באתר" lead="חפשו לפי כותרת, מילות מפתח, תקציר או קטגוריה.">
        <SearchBox autoFocus={false} />
      </Section>

      <Section tone="sand" eyebrow="קטגוריות" title="לפי נושא">
        <div className={styles.categories}>
          {categories.map((c) => {
            const count = getArticlesByCategory(c.id).length;
            return (
              <Link key={c.id} href={c.path} className={styles.category}>
                <span className={styles.categoryTitle}>{c.title}</span>
                <span className={styles.categoryBlurb}>{c.blurb}</span>
                <span className={styles.count}>{count} מאמרים ←</span>
              </Link>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="מומלץ" title="מדריכי היסוד">
        <CardGrid cols={4}>
          {featured.map((a) => (
            <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
          ))}
        </CardGrid>
      </Section>

      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="לא מצאתם את מה שחיפשתם? כתבו לנו ונפנה אתכם למידע הנכון."
        source="knowledge-center"
      />
    </>
  );
}
