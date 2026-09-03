import type { Article } from '@/lib/content';
import { imageForArticle } from '@/lib/imageMapping';
import { ArticleCard, CardGrid } from '@/components/Cards';
import { Section } from '@/components/ui/Section';

interface RelatedArticlesProps {
  articles: Article[];
  title?: string;
}

/** Chosen by topic relationship in getRelatedArticles, never at random. */
export function RelatedArticles({ articles, title = 'מאמרים נוספים שעשויים לעניין אתכם' }: RelatedArticlesProps) {
  if (!articles.length) return null;
  return (
    <Section tone="sand" title={title}>
      <CardGrid cols={4}>
        {articles.map((a) => (
          <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
        ))}
      </CardGrid>
    </Section>
  );
}
