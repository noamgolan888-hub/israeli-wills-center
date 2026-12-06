import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { PhoneLink, WhatsAppButton, EmailButton } from '@/components/ContactActions';
import { getFooterColumns, LEGAL_LINKS } from '@/lib/navigation';
import { getSiteData } from '@/lib/content';
import { SITE_CONFIG, mailtoUrl } from '@/lib/siteConfig';
import styles from './Footer.module.css';

export function Footer() {
  const columns = getFooterColumns();
  const { officialSources } = getSiteData();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Logo variant="light" />
            <p className={styles.brandText}>{SITE_CONFIG.description}</p>
            <p className={styles.brandNote}>{SITE_CONFIG.tagline}</p>
          </div>

          {columns.map((col) => (
            <nav key={col.title} className={styles.col} aria-label={col.title}>
              <h2 className={styles.colTitle}>{col.title}</h2>
              <ul className={styles.colList}>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className={styles.col}>
            <h2 className={styles.colTitle}>יצירת קשר</h2>
            <ul className={styles.contactList}>
              <li>
                <span className={styles.contactKey}>וואטסאפ</span>
                <PhoneLink className={styles.contactValue} source="footer" />
              </li>
              <li>
                <span className={styles.contactKey}>טלפון</span>
                <PhoneLink className={styles.contactValue} source="footer" />
              </li>
              <li>
                <span className={styles.contactKey}>אימייל</span>
                {SITE_CONFIG.email ? (
                  <a href={mailtoUrl() ?? undefined} className={styles.contactValue} dir="ltr">
                    {SITE_CONFIG.email}
                  </a>
                ) : (
                  <span className={styles.soon}>בקרוב</span>
                )}
              </li>
            </ul>
            <div className={styles.footerActions}>
              <WhatsAppButton size="sm" block source="footer" />
              <EmailButton size="sm" tone="ghostLight" block source="footer" />
            </div>
          </div>
        </div>

        <section className={styles.sources} aria-labelledby="footer-sources">
          <h2 id="footer-sources" className={styles.colTitle}>מקורות ומידע רשמי</h2>
          <ul className={styles.sourceList}>
            {officialSources.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                  <span className="visually-hidden"> (נפתח בחלון חדש)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className={styles.disclaimer}>
          המידע באתר הוא מידע כללי ואינו מהווה תחליף לייעוץ משפטי פרטני המתחשב בנסיבות המקרה.
          עיון באתר או פנייה דרכו אינם יוצרים יחסי עורך דין–לקוח.
        </p>

        <div className={styles.bottom}>
          <p className={styles.copy}>
            © {year} {SITE_CONFIG.siteName}. כל הזכויות שמורות.
          </p>
          <ul className={styles.legal}>
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
