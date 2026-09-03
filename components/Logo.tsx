import { SITE_CONFIG } from '@/lib/siteConfig';

/**
 * The supplied logo concept is a 352x320 raster on a white plate, drawn in navy
 * and gold. It is redrawn here as vector art in the brand's black and gold so
 * it stays crisp at any size and sits correctly on both light and dark
 * surfaces. Shape language (shield + quill) follows the original concept.
 */

type Variant = 'dark' | 'light';

interface LogoProps {
  /** `dark` = for light backgrounds. `light` = for dark backgrounds. */
  variant?: Variant;
  /** Render the wordmark next to the mark. */
  withWordmark?: boolean;
  className?: string;
}

export function LogoMark({ variant = 'dark', className }: { variant?: Variant; className?: string }) {
  const shield = variant === 'dark' ? 'var(--ink)' : 'var(--paper)';
  return (
    <svg viewBox="0 0 96 104" className={className} aria-hidden="true" focusable="false">
      {/* Shield outline */}
      <path
        d="M48 3 6 17v38c0 24 18 39.5 42 46 24-6.5 42-22 42-46V17L48 3Z"
        fill="none"
        stroke={shield}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {/* Quill: vane */}
      <path
        d="M63 21c-13 9-23 23-27 39-1.3 5-1.8 9.6-1.7 14.4 5.3-2.6 10-6 14-10.2 10.6-11 16.4-25.6 16.6-42-.6-.6-1.3-.9-1.9-1.2Z"
        fill="var(--gold)"
      />
      {/* Quill: shaft */}
      <path
        d="M64.6 22.4 33 82"
        stroke="var(--gold-dim)"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ variant = 'dark', withWordmark = true, className }: LogoProps) {
  const primary = variant === 'dark' ? 'var(--ink)' : 'var(--paper)';
  const secondary = variant === 'dark' ? 'var(--text-muted)' : 'var(--text-on-dark-muted)';

  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.7rem' }}>
      <LogoMark variant={variant} className="logo-mark" />
      {withWordmark && (
        <span style={{ display: 'grid', lineHeight: 1.12 }}>
          <span style={{ color: primary, fontWeight: 800, fontSize: '1.0625rem', letterSpacing: '-0.02em' }}>
            המרכז הישראלי
          </span>
          <span style={{ color: 'var(--gold)', fontWeight: 800, fontSize: '1.0625rem', letterSpacing: '-0.02em' }}>
            לצוואות
          </span>
          <span style={{ color: secondary, fontWeight: 500, fontSize: '0.6875rem', letterSpacing: '0.01em' }}>
            תכנון. שקט נפשי. הגנה על היקרים לכם.
          </span>
        </span>
      )}
      <span className="visually-hidden">{SITE_CONFIG.siteName}</span>
    </span>
  );
}
