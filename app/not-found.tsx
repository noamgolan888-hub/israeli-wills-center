import type { Metadata } from 'next';
import { getAllArticles } from '@/lib/content';
import { imageForArticle } from '@/lib/imageMapping';
import { ArticleCard, CardGrid } from '@/components/Cards';
import { ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { SearchWithQuery } from '@/components/SearchWithQuery';

export const metadata: Metadata = {
  title: 'העמוד שחיפשתם לא נמצא',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const popular = getAllArticles().filter((a) => a.cluster === 'anchor').slice(0, 4);

  return (
    <>
      <PageHero
        eyebrow="שגיאה 404"
        title="העמוד שחיפשתם לא נמצא"
        lead="ייתכן שהכתובת השתנתה או שהוקלדה בטעות. אפשר לחפש כאן, או להתחיל מאחד המדריכים."
      />

      <Section title="חיפוש באתר">
        <SearchWithQuery />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)', marginBlockStart: 'var(--s-6)' }}>
          <ButtonLink href="/" tone="gold">
            חזרה לעמוד הבית
          </ButtonLink>
          <ButtonLink href="/מרכז-הידע/" tone="outline">
            למרכז הידע
          </ButtonLink>
          <ButtonLink href="/צור-קשר/" tone="outline">
            צור קשר
          </ButtonLink>
        </div>
      </Section>

      <Section tone="sand" eyebrow="מאמרים פופולריים" title="אולי חיפשתם את אחד מאלה">
        <CardGrid cols={4}>
          {popular.map((a) => (
            <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
          ))}
        </CardGrid>
      </Section>
    </>
  );
}
