'use client';

import { useEffect, useState } from 'react';
import { track } from '@/lib/analytics';
import { WhatsAppIcon, PhoneIcon, MailIcon } from '@/components/ContactActions';
import { EMAIL_DISABLED_NOTE, WHATSAPP_LABEL, mailtoUrl, telUrl, whatsappUrl } from '@/lib/siteConfig';
import styles from './StickyActions.module.css';

interface StickyActionsProps {
  /** Prefilled WhatsApp text for the current page. */
  message?: string;
}

/**
 * Floating WhatsApp action on wide screens and a three-up action bar on narrow
 * ones. Both are part of the design system rather than a bolted-on green
 * widget: white plate, gold hairline, brand shadow.
 */
export function StickyActions({ message }: StickyActionsProps) {
  const [scrolled, setScrolled] = useState(false);
  const email = mailtoUrl();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 320);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <a
        href={whatsappUrl(message)}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.fab}
        data-visible={scrolled ? 'true' : 'false'}
        onClick={() => track('whatsapp_click', { source: 'sticky-fab' })}
      >
        <span className={styles.fabIcon}>
          <WhatsAppIcon />
        </span>
        <span className={styles.fabLabel}>{WHATSAPP_LABEL}</span>
      </a>

      <nav className={styles.bar} aria-label="פעולות מהירות">
        <a
          href={whatsappUrl(message)}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.barItem}
          data-primary="true"
          onClick={() => track('whatsapp_click', { source: 'mobile-bar' })}
        >
          <WhatsAppIcon />
          וואטסאפ
        </a>
        <a href={telUrl()} className={styles.barItem} onClick={() => track('phone_click', { source: 'mobile-bar' })}>
          <PhoneIcon />
          שיחה
        </a>
        {email ? (
          <a href={email} className={styles.barItem} onClick={() => track('email_click', { source: 'mobile-bar' })}>
            <MailIcon />
            אימייל
          </a>
        ) : (
          <span className={styles.barItem} data-disabled="true" title={EMAIL_DISABLED_NOTE} aria-disabled="true">
            <MailIcon />
            אימייל
            <span className="visually-hidden"> – {EMAIL_DISABLED_NOTE}</span>
          </span>
        )}
      </nav>
    </>
  );
}
