'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { NavItem } from '@/lib/navigation';
import type { ImageAsset } from '@/lib/images';
import { track } from '@/lib/analytics';
import styles from './Header.module.css';

type FeatureWithAsset = NonNullable<NavItem['feature']> & { asset: ImageAsset | null };
export type NavItemWithAssets = Omit<NavItem, 'feature'> & { feature?: FeatureWithAsset };

/**
 * Desktop navigation. Mega menus open on hover for pointer users and on
 * focus/Enter for keyboard users, and close on Escape or outside click.
 */
export function NavBar({ items }: { items: NavItemWithAssets[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => setOpenIndex(null), [pathname]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIndex(null);
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenIndex(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [openIndex]);

  const open = (i: number) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenIndex(i);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenIndex(null), 140);
  };

  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <nav ref={navRef} className={styles.nav} aria-label="ניווט ראשי">
      {items.map((item, i) => {
        const hasMenu = Boolean(item.groups?.length);
        const isOpen = openIndex === i;

        return (
          <div
            key={item.href}
            className={styles.navItem}
            data-open={isOpen ? 'true' : 'false'}
            onMouseEnter={() => hasMenu && open(i)}
            onMouseLeave={scheduleClose}
          >
            <Link
              href={item.href}
              className={styles.navLink}
              aria-current={isCurrent(item.href) ? 'page' : undefined}
              aria-expanded={hasMenu ? isOpen : undefined}
              onFocus={() => hasMenu && open(i)}
              onClick={() => track('nav_cta_click', { label: item.label })}
            >
              {item.label}
              {hasMenu && (
                <svg className={styles.caret} viewBox="0 0 12 12" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
                </svg>
              )}
            </Link>

            {hasMenu && isOpen && (
              <div className={styles.mega} data-with-feature={item.feature ? 'true' : 'false'}>
                {item.groups?.map((group) => (
                  <div key={group.label}>
                    <p className={styles.megaGroupTitle}>{group.label}</p>
                    <div className={styles.megaList}>
                      {group.children.map((child) => (
                        <Link key={child.href} href={child.href}>
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}

                {item.feature && (
                  <Link href={item.feature.href} className={styles.feature}>
                    {item.feature.asset && (
                      <span className={styles.featureImg}>
                        <img
                          src={`/images/${item.feature.asset.id}-400.jpg`}
                          alt=""
                          width={item.feature.asset.width}
                          height={item.feature.asset.height}
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                    )}
                    <span className={styles.featureTitle}>{item.feature.title}</span>
                    <span className={styles.featureText}>{item.feature.text}</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
