'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { NavItem } from '@/lib/navigation';
import { WhatsAppButton, CallButton } from '@/components/ContactActions';
import headerStyles from './Header.module.css';
import styles from './MobileNav.module.css';

/** Slide-in navigation for narrow viewports, with focus trapping. */
export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
    setExpanded(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={headerStyles.burger}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="visually-hidden">{open ? 'סגירת התפריט' : 'פתיחת התפריט'}</span>
        {open ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6 18 18M18 6 6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        )}
      </button>

      {open && <div className={styles.scrim} onClick={() => setOpen(false)} aria-hidden="true" />}

      <div
        id="mobile-nav"
        ref={panelRef}
        className={styles.panel}
        data-open={open ? 'true' : 'false'}
        role="dialog"
        aria-modal={open}
        aria-label="ניווט ראשי"
        inert={!open}
      >
        <nav className={styles.list}>
          {items.map((item) =>
            item.groups?.length ? (
              <div key={item.href} className={styles.group}>
                <div className={styles.groupHead}>
                  <Link href={item.href} className={styles.groupLink}>
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={expanded === item.href}
                    onClick={() => setExpanded((v) => (v === item.href ? null : item.href))}
                  >
                    <span className="visually-hidden">
                      {expanded === item.href ? `סגירת ${item.label}` : `פתיחת ${item.label}`}
                    </span>
                    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2"
                      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                      style={{ transform: expanded === item.href ? 'rotate(180deg)' : undefined }}>
                      <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
                    </svg>
                  </button>
                </div>
                {expanded === item.href && (
                  <div className={styles.sub}>
                    {item.groups.flatMap((g) => g.children).slice(0, 10).map((c) => (
                      <Link key={c.href} href={c.href}>
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={styles.groupLink}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className={styles.panelActions}>
          <WhatsAppButton block source="mobile-nav" />
          <CallButton block source="mobile-nav" />
        </div>
      </div>
    </>
  );
}
