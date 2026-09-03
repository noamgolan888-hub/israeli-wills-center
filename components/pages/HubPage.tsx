import {
  getArticlesByCategory,
  getArticlesByCluster,
  getCategories,
  type Hub,
} from '@/lib/content';
import { imageForArticle } from '@/lib/imageMapping';
import { breadcrumbSchema, JsonLd, webPageSchema } from '@/lib/schema';
import { ArticleCard, CardGrid } from '@/components/Cards';
import { CTASection } from '@/components/CTASection';
import { Section } from '@/components/ui/Section';
import { PageHero } from '@/components/PageHero';
import { Breadcrumbs, articleStyles as s } from '@/components/article/parts';

export function HubPage({ hub }: { hub: Hub }) {
  const categories = getCategories();
  const crumbs = [
    { label: 'ראשי', href: '/' },
    { label: hub.title, href: `/${hub.slug}/` },
  ];

  const fromClusters = hub.clusters.flatMap((c) => getArticlesByCluster(c));
  const groups = hub.categories
    .map((id) => ({
      category: categories.find((c) => c.id === id),
      articles: getArticlesByCategory(id),
    }))
    .filter((g) => g.category && g.articles.length > 0);

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ title: hub.title, description: hub.lead, path: `/${hub.slug}/` }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero title={hub.title} lead={hub.lead} image={hub.image} />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      {(hub.intro.length > 0 || hub.bullets.length > 0) && (
        <Section title="מה חשוב לדעת">
          <div className={s.shared} style={{ maxInlineSize: '70ch' }}>
            {hub.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
            {hub.bullets.length > 0 && (
              <ul className={s.bullets}>
                {hub.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        </Section>
      )}

      {fromClusters.length > 0 && (
        <Section
          tone="sand"
          eyebrow="כל המאמרים"
          title={`${fromClusters.length} מאמרים בנושא`}
        >
          <CardGrid cols={3}>
            {fromClusters.map((a) => (
              <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
            ))}
          </CardGrid>
        </Section>
      )}

      {groups.map((group, i) => (
        <Section
          key={group.category?.id}
          tone={i % 2 === 0 ? 'paper' : 'sand'}
          eyebrow={group.category?.blurb}
          title={group.category?.title}
        >
          <CardGrid cols={3}>
            {group.articles.map((a) => (
              <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
            ))}
          </CardGrid>
        </Section>
      ))}

      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="לא בטוחים מאיפה להתחיל? כתבו לנו ונכוון אתכם למידע הרלוונטי."
        source={`hub:${hub.slug}`}
        secondary={{ label: 'לכל המידע על צוואות', href: '/מרכז-הידע/' }}
      />
    </>
  );
}
