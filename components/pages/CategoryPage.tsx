import { getArticlesByCategory, getCategories, type Category } from '@/lib/content';
import { imageForArticle, imageForCategory } from '@/lib/imageMapping';
import { breadcrumbSchema, JsonLd, webPageSchema } from '@/lib/schema';
import { ArticleCard, CardGrid } from '@/components/Cards';
import { CTASection } from '@/components/CTASection';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { Breadcrumbs } from '@/components/article/parts';
import Link from 'next/link';
import styles from './CategoryPage.module.css';

export function CategoryPage({ category }: { category: Category }) {
  const articles = getArticlesByCategory(category.id);
  const others = getCategories().filter((c) => c.id !== category.id);
  const path = category.path;
  const crumbs = [
    { label: 'ראשי', href: '/' },
    { label: 'מרכז הידע', href: '/מרכז-הידע/' },
    { label: category.title, href: path },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ title: category.title, description: category.blurb, path }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero eyebrow="מרכז הידע" title={category.title} lead={category.blurb} image={imageForCategory(category.id)} />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <Section title={`${articles.length} מאמרים בקטגוריה זו`}>
        <CardGrid cols={3}>
          {articles.map((a) => (
            <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
          ))}
        </CardGrid>
      </Section>

      <Section tone="sand" title="קטגוריות נוספות">
        <ul className={styles.chips}>
          {others.map((c) => (
            <li key={c.id}>
              <Link href={c.path}>{c.title}</Link>
            </li>
          ))}
        </ul>
      </Section>

      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="שאלה על המקרה שלכם? כתבו לנו ונחזור אליכם עם מידע ראשוני."
        source={`category:${category.slug}`}
      />
    </>
  );
}
