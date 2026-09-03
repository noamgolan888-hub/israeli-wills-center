import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonTone = 'gold' | 'dark' | 'outline' | 'ghostLight' | 'whatsapp';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface CommonProps {
  tone?: ButtonTone;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
  children: ReactNode;
}

export function buttonClass({ tone = 'gold', size = 'md', block, className }: Omit<CommonProps, 'children'>): string {
  return [
    styles.base,
    styles[tone],
    size === 'lg' ? styles.lg : size === 'sm' ? styles.sm : '',
    block ? styles.block : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}

interface ButtonLinkProps extends CommonProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> {
  href: string;
  /** Set for links that leave the site. Adds rel and an accessible hint. */
  external?: boolean;
}

/** A link styled as a button. Internal hrefs route through next/link. */
export function ButtonLink({
  href, tone, size, block, className, children, external, ...rest
}: ButtonLinkProps) {
  const cls = buttonClass({ tone, size, block, className });
  if (external || href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:')) {
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

export { styles as buttonStyles };
