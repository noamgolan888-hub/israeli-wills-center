import Link from 'next/link';
import {
  getArticlesByParent,
  getCategories,
  getObjectionsExtras,
  getRelatedArticles,
  metaDescription,
  resolveInternalLinks,
  type Article,
} from '@/lib/content';
import { imageForArticle } from '@/lib/imageMapping';
import { requireImage } from '@/lib/images';
import { whatsappMessageFor } from '@/lib/siteConfig';
import { articleSchema, breadcrumbSchema, faqSchema, JsonLd, webPageSchema, type Crumb } from '@/lib/schema';
import { Picture } from '@/components/ui/Picture';
import { ArticleCard, CardGrid } from '@/components/Cards';
import { CTASection } from '@/components/CTASection';
import { RelatedArticles } from '@/components/RelatedArticles';
import { WhatsAppButton, CallButton } from '@/components/ContactActions';
import { Section } from '@/components/ui/Section';
import {
  AnswerCard,
  ArticleSection,
  articleStyles as s,
  Breadcrumbs,
  FaqList,
  InternalLinks,
  LegalDisclaimer,
  Sources,
  UpdatedOn,
} from '@/components/article/parts';

const CLUSTER_KICKER: Record<Article['cluster'], string> = {
  anchor: 'מדריך מקיף',
  longtail: 'שאלה ותשובה',
  objections: 'התנגדות לצוואה',
  blended: 'פרק ב ומשפחות מורכבות',
  notarial: 'צוואה נוטריונית',
};

const PARENT_LABEL: Record<string, string> = {
  'שאלות-צוואה': 'שאלות ותשובות',
  'התנגדות-לצוואה': 'התנגדות לצוואה',
  'פרק-ב': 'פרק ב ומשפחות מורכבות',
  'notarial-will': 'צוואה נוטריונית',
};

export function buildCrumbs(article: Article): Crumb[] {
  const crumbs: Crumb[] = [{ label: 'ראשי', href: '/' }];
  if (article.parent) {
    crumbs.push({ label: PARENT_LABEL[article.parent] ?? article.parent, href: `/${article.parent}/` });
  } else {
    const category = getCategories().find((c) => c.id === article.category);
    if (category && category.path !== article.path) {
      crumbs.push({ label: category.title, href: category.path });
    }
  }
  crumbs.push({ label: article.title, href: article.path });
  return crumbs;
}

export function ArticlePage({ article }: { article: Article }) {
  const crumbs = buildCrumbs(article);
  const description = metaDescription(article);
  const links = resolveInternalLinks(article);
  const related = getRelatedArticles(article, 4);
  const imageId = imageForArticle(article);
  const heroAsset = imageId ? requireImage(imageId) : null;
  const message = whatsappMessageFor({ title: article.title, cluster: article.cluster });

  // /התנגדות-לצוואה/ is both an anchor guide and the parent of 30 articles.
  const children = getArticlesByParent(article.slug);
  const isClusterHome = children.length > 0;
  const objections = isClusterHome && article.cluster === 'objections' ? getObjectionsExtras() : null;

  const schema: object[] = [
    webPageSchema({ title: article.seoTitle, description, path: article.path }),
    articleSchema(article, description, article.sources, article.updatedAt),
    breadcrumbSchema(crumbs),
  ];
  // FAQPage only where this FAQ is not repeated verbatim across the cluster.
  if (article.faq.length > 0 && !article.faqShared) schema.push(faqSchema(article.faq));

  return (
    <>
      <JsonLd data={schema} />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />

        <div className={s.layout}>
          <article>
            <header className={s.header}>
              <span className={s.kicker}>{CLUSTER_KICKER[article.cluster]}</span>
              <h1 className={s.title}>{article.title}</h1>
              <div className={s.meta}>
                <UpdatedOn date={article.updatedAt} />
                {article.keywords[0] && <span className={s.metaItem}>נושא: {article.keywords[0]}</span>}
              </div>
            </header>

            {heroAsset && (
              <div className={s.hero}>
                <Picture
                  id={heroAsset.id}
                  sizes="(min-width: 64rem) 780px, 100vw"
                  priority
                  imgClassName=""
                />
              </div>
            )}

            <AnswerCard text={article.answer} />

            {article.serviceNote && (
              <p className={s.disclaimer}>
                <strong>פגישה במקום שנוח לכם:</strong> {article.serviceNote}
              </p>
            )}

            {objections && objections.proceduralFacts.length > 0 && (
              <section className={s.shared}>
                <h2 className={s.sectionHeading}>עובדות פרוצדורליות שחשוב להכיר</h2>
                <ul className={s.bullets}>
                  {objections.proceduralFacts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </section>
            )}

            <div className={s.body}>
              {article.sections.map((section, i) => (
                <ArticleSection key={`${section.heading}-${i}`} section={section} />
              ))}

              <FaqList items={article.faq} />
              <InternalLinks links={links} />
              <Sources sources={article.sources} />

              {article.cta && (
                <section className={s.cta}>
                  <h2 className={s.sectionHeading}>רוצים לבדוק מה נכון במקרה שלכם?</h2>
                  <p className={s.ctaText}>{article.cta}</p>
                  <div className={s.ctaActions}>
                    <WhatsAppButton tone="gold" message={message} source={`article:${article.slug}`} />
                    <CallButton tone="ghostLight" source={`article:${article.slug}`} />
                  </div>
                </section>
              )}

              <LegalDisclaimer />
            </div>
          </article>

          <aside className={s.aside}>
            <div className={s.asideCard}>
              <h2 className={s.asideTitle}>ייעוץ בוואטסאפ חינם</h2>
              <p className={s.asideText}>
                שאלה קצרה על המקרה שלכם? כתבו לנו ונחזור אליכם עם מידע ראשוני.
              </p>
              <WhatsAppButton block message={message} source={`aside:${article.slug}`} />
              <CallButton block source={`aside:${article.slug}`} />
            </div>

            <div className={s.asideCard}>
              <h2 className={s.asideTitle}>פגישה במקום שנוח לכם</h2>
              <p className={s.asideText}>
                בבית, בבית אבות או בדיור מוגן, ובמקרים מתאימים גם בבית קפה שקט קרוב אליכם.
              </p>
              <Link href="/צוואה-עד-הבית/" className={s.asideTitle} style={{ color: 'var(--gold-dim)' }}>
                צוואה עד הבית ←
              </Link>
            </div>

            {links.length > 0 && (
              <div className={s.asideCard}>
                <h2 className={s.asideTitle}>נושאים קשורים</h2>
                <div className={s.links}>
                  {links.slice(0, 6).map((l) => (
                    <Link key={l.href} href={l.href}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {isClusterHome && (
        <Section
          tone="sand"
          eyebrow="כל המאמרים באשכול"
          title={objections?.lead ? 'התנגדות לצוואה – כל הנושאים' : `${article.title} – כל הנושאים`}
          lead={`${children.length} מאמרים ממוקדים בנושא זה.`}
        >
          <CardGrid cols={3}>
            {children.map((child) => (
              <ArticleCard key={child.path} article={child} image={imageForArticle(child)} />
            ))}
          </CardGrid>
        </Section>
      )}

      {!isClusterHome && <RelatedArticles articles={related} />}

      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="נשמח לשמוע מה המצב שלכם ולהסביר אילו אפשרויות עומדות בפניכם."
        message={message}
        source={`article-footer:${article.slug}`}
        secondary={{ label: 'לכל המידע על צוואות', href: '/מרכז-הידע/' }}
      />
    </>
  );
}
