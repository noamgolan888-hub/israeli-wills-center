import Link from 'next/link';
import { dateLabel, getNews, newsPath, NEWS_BASE, type NewsItem } from '@/lib/news';
import { getArticleByPath } from '@/lib/content';
import { breadcrumbSchema, JsonLd, webPageSchema, type Crumb } from '@/lib/schema';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { CTASection } from '@/components/CTASection';
import { WhatsAppButton, CallButton } from '@/components/ContactActions';
import { articleStyles as s, Breadcrumbs, LegalDisclaimer } from '@/components/article/parts';
import styles from './NewsPage.module.css';

const NEWS_TITLE = 'חדשות ופסקי דין';
const NEWS_LEAD = 'תקצירים בשפה פשוטה של פסקי דין חדשים בנושא צוואות וירושה, ומה אפשר ללמוד מהם.';

const indexCrumbs: Crumb[] = [
  { label: 'ראשי', href: '/' },
  { label: NEWS_TITLE, href: NEWS_BASE },
];

export function NewsPage() {
  const items = getNews();
  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ title: NEWS_TITLE, description: NEWS_LEAD, path: NEWS_BASE }),
          breadcrumbSchema(indexCrumbs),
        ]}
      />
      <PageHero eyebrow="עדכונים" title={NEWS_TITLE} lead={NEWS_LEAD} image="gavel" />
      <div className="container">
        <Breadcrumbs crumbs={indexCrumbs} />
      </div>
      <Section>
        <div className={styles.list}>
          {items.map((item) => (
            <Link key={item.slug} href={newsPath(item)} className={styles.item}>
              <span className={styles.meta}>
                <span>{item.court}</span>
                <span>{dateLabel(item)}</span>
              </span>
              <h2 className={styles.title}>{item.title}</h2>
              <p className={styles.summary}>{item.summary}</p>
              <span className={styles.more}>לתקציר המלא ←</span>
            </Link>
          ))}
        </div>
      </Section>
      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="פסק דין דומה למה שקורה אצלכם? כתבו לנו ונסביר מה זה אומר במקרה שלכם."
        source="news"
        secondary={{ label: 'לכל המידע על צוואות', href: '/מרכז-הידע/' }}
      />
    </>
  );
}

export function NewsItemPage({ item }: { item: NewsItem }) {
  const crumbs: Crumb[] = [...indexCrumbs, { label: item.title, href: newsPath(item) }];
  const related = item.related
    .map((p) => getArticleByPath(p))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const message = `שלום, קראתי באתר על פסק הדין "${item.title}" ואשמח להתייעץ.`;
  const source = `news:${item.slug}`;

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ title: item.title, description: item.summary, path: newsPath(item) }),
          {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: item.title,
            description: item.summary,
            inLanguage: 'he-IL',
            datePublished: item.date,
            isAccessibleForFree: true,
            citation: { '@type': 'CreativeWork', name: item.source.label, url: item.source.url },
          },
          breadcrumbSchema(crumbs),
        ]}
      />
      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
        <div className={s.layout}>
          <article>
            <header className={s.header}>
              <span className={s.kicker}>פסק דין</span>
              <h1 className={s.title}>{item.title}</h1>
              <div className={`${s.meta} ${styles.facts}`}>
                <span className={s.metaItem}>{item.court}</span>
                <span className={s.metaItem}>{dateLabel(item)}</span>
                {item.caseNumber && <span className={s.metaItem}>{item.caseNumber}</span>}
              </div>
            </header>

            <div className={s.answer}>
              <span className={s.answerLabel}>בקצרה</span>
              <p className={s.answerText}>{item.summary}</p>
            </div>

            <div className={s.body}>
              {item.sections.map((section) => (
                <section key={section.heading} className="prose">
                  <h2 className={s.sectionHeading}>{section.heading}</h2>
                  {section.paragraphs.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </section>
              ))}

              <p className={styles.source}>
                מקור:{' '}
                <a href={item.source.url} target="_blank" rel="noopener noreferrer">
                  {item.source.label}
                </a>
                . התקציר מבוסס על הדיווח שפורסם ועל פסק הדין כפי שתואר בו.
              </p>

              {related.length > 0 && (
                <section>
                  <h2 className={s.sectionHeading}>להרחבה באתר</h2>
                  <div className={s.links}>
                    {related.map((a) => (
                      <Link key={a.path} href={a.path}>
                        {a.title}
                      </Link>
                    ))}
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
                רוצים לדעת מה המשמעות של פסק הדין במקרה שלכם? כתבו לנו.
              </p>
              <WhatsAppButton block message={message} source={`aside:${source}`} />
              <CallButton block source={`aside:${source}`} />
            </div>
            <div className={s.asideCard}>
              <h2 className={s.asideTitle}>עוד פסקי דין</h2>
              <Link href={NEWS_BASE} className={s.asideTitle} style={{ color: 'var(--gold-dim)' }}>
                לכל החדשות ←
              </Link>
            </div>
          </aside>
        </div>
      </div>
      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="נשמח לשמוע מה המצב שלכם ולהסביר אילו אפשרויות עומדות בפניכם."
        message={message}
        source={`news-footer:${item.slug}`}
        secondary={{ label: 'לכל החדשות ופסקי הדין', href: NEWS_BASE }}
      />
    </>
  );
}
