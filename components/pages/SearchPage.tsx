import { breadcrumbSchema, JsonLd, webPageSchema } from '@/lib/schema';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { Breadcrumbs } from '@/components/article/parts';
import { SearchWithQuery } from '@/components/SearchWithQuery';

export function SearchPage() {
  const crumbs = [
    { label: 'ראשי', href: '/' },
    { label: 'חיפוש באתר', href: '/חיפוש/' },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            title: 'חיפוש באתר',
            description: 'חיפוש בכל המאמרים באתר לפי כותרת, מילות מפתח, תקציר וקטגוריה.',
            path: '/חיפוש/',
          }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero
        eyebrow="חיפוש"
        title="חיפוש באתר"
        lead="חפשו לפי כותרת, מילות מפתח, תקציר או קטגוריה."
      />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <Section>
        <SearchWithQuery />
      </Section>
    </>
  );
}
