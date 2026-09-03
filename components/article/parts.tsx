import Link from 'next/link';
import type { Block, OfficialSource, Section as ContentSection } from '@/lib/content';
import type { Crumb } from '@/lib/schema';
import styles from './Article.module.css';

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav className={styles.crumbs} aria-label="מיקום באתר">
      <ol className={styles.crumbsList}>
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={c.href}>
              {last ? (
                <span aria-current="page">{c.label}</span>
              ) : (
                <>
                  <Link href={c.href}>{c.label}</Link>
                  <span className={styles.sep} aria-hidden="true">
                    /
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The short, page-specific answer. Also the source of the meta description. */
export function AnswerCard({ text, label = 'התשובה בקצרה' }: { text: string; label?: string }) {
  return (
    <div className={styles.answer}>
      <span className={styles.answerLabel}>{label}</span>
      <p className={styles.answerText}>{text}</p>
    </div>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) =>
        block.type === 'p' ? (
          <p key={i}>{block.text}</p>
        ) : (
          <ul key={i} className={styles.bullets}>
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ),
      )}
    </>
  );
}

/**
 * Renders one content section. Sections whose copy is shared across the cluster
 * are framed as general guidance, so the page never presents boilerplate as
 * writing specific to this article.
 */
export function ArticleSection({ section }: { section: ContentSection }) {
  const body = (
    <>
      {section.heading && <h2 className={styles.sectionHeading}>{section.heading}</h2>}
      <Blocks blocks={section.blocks} />
    </>
  );

  if (!section.shared) return <section>{body}</section>;

  return (
    <section className={styles.shared}>
      {body}
      <span className={styles.sharedNote}>
        הנחיה כללית שמופיעה גם במדריכים אחרים בנושא זה, ואינה מותאמת למקרה מסוים.
      </span>
    </section>
  );
}

export function FaqList({ items, title = 'שאלות נפוצות' }: { items: { q: string; a: string }[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="faq-heading">
      <h2 id="faq-heading" className={styles.sectionHeading}>
        {title}
      </h2>
      <div className={styles.faq}>
        {items.map((item) => (
          <details key={item.q} className={styles.faqItem}>
            <summary className={styles.faqQuestion}>{item.q}</summary>
            <p className={styles.faqAnswer}>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

const ExternalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

export function Sources({ sources }: { sources: OfficialSource[] }) {
  if (!sources.length) return null;
  return (
    <section className={styles.sources} aria-labelledby="sources-heading">
      <h2 id="sources-heading" className={styles.sourcesTitle}>
        מקורות ומידע רשמי
      </h2>
      <p className={styles.sourcesNote}>
        קישורים לאתרים רשמיים. המידע באתרים אלה עשוי להתעדכן מעת לעת.
      </p>
      <ul className={styles.sourcesList}>
        {sources.map((s) => (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              <ExternalIcon />
              {s.label}
              <span className="visually-hidden"> (נפתח בחלון חדש)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function InternalLinks({ links }: { links: { label: string; href: string }[] }) {
  if (!links.length) return null;
  return (
    <section aria-labelledby="internal-heading">
      <h2 id="internal-heading" className={styles.sectionHeading}>
        המשיכו לקרוא בנושאים קשורים
      </h2>
      <div className={styles.links}>
        {links.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function UpdatedOn({ date }: { date: string }) {
  const formatted = new Intl.DateTimeFormat('he-IL', { dateStyle: 'long' }).format(new Date(date));
  return (
    <span className={styles.metaItem}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      עודכן לאחרונה: <time dateTime={date}>{formatted}</time>
    </span>
  );
}

export function LegalDisclaimer() {
  return (
    <p className={styles.disclaimer}>
      המידע בעמוד זה הוא מידע כללי ואינו מהווה תחליף לייעוץ משפטי פרטני המתחשב בנסיבות המקרה.
      קריאת העמוד או פנייה דרך האתר אינן יוצרות יחסי עורך דין–לקוח.
    </p>
  );
}

export { styles as articleStyles };
