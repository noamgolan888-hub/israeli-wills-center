import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { MobileNav } from '@/components/MobileNav';
import { NavBar } from '@/components/NavBar';
import { getPrimaryNav } from '@/lib/navigation';
import { requireImage } from '@/lib/images';
import { SITE_CONFIG } from '@/lib/siteConfig';
import styles from './Header.module.css';

/**
 * Server component: the navigation tree is built at build time from the content
 * layer, and only the interactive shell (mega menu, burger) is client-side.
 */
export function Header() {
  const nav = getPrimaryNav();
  const navWithImages = nav.map((item) => ({
    ...item,
    feature: item.feature
      ? { ...item.feature, asset: requireImage(item.feature.image) }
      : undefined,
  }));

  return (
    <>
      <header className={styles.header}>
        <div className={`container ${styles.bar}`}>
          <Link href="/" className={styles.brand} aria-label={`${SITE_CONFIG.siteName} – לעמוד הבית`}>
            <Logo />
          </Link>

          <NavBar items={navWithImages} />

          <div className={styles.actions}>
            <a
              href={`tel:${SITE_CONFIG.phoneDial}`}
              className={styles.contactBlock}
              aria-label={`התקשרו אלינו: ${SITE_CONFIG.phone}`}
            >
              <svg className={styles.contactIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
              </svg>
              <span className={styles.contactLabel}>
                <small>ייעוץ ראשוני</small>
                <strong dir="ltr">{SITE_CONFIG.phone}</strong>
              </span>
            </a>

            <MobileNav items={nav} />
          </div>
        </div>
      </header>
    </>
  );
}
