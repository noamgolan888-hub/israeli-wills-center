import type { ReactNode } from 'react';
import styles from './Section.module.css';

export type SectionTone = 'paper' | 'sand' | 'sand2' | 'dark';

interface SectionProps {
  tone?: SectionTone;
  size?: 'md' | 'lg';
  /** Small gold label above the heading, as in the reference design. */
  eyebrow?: string;
  title?: string;
  lead?: ReactNode;
  align?: 'start' | 'center';
  /** Heading level, so each page keeps a single H1 and a sane outline. */
  as?: 'h2' | 'h3';
  id?: string;
  className?: string;
  children: ReactNode;
}

export function Section({
  tone = 'paper', size = 'md', eyebrow, title, lead, align = 'start', as: Heading = 'h2', id, className, children,
}: SectionProps) {
  return (
    <section className={`${styles.section} ${className ?? ''}`} data-tone={tone} data-size={size} id={id}>
      <div className="container">
        {(eyebrow || title || lead) && (
          <header className={styles.head} data-align={align}>
            {eyebrow && (
              <span className={`eyebrow ${tone === 'dark' ? 'eyebrow-on-dark' : ''}`}>{eyebrow}</span>
            )}
            {title && <Heading className={styles.title}>{title}</Heading>}
            {lead && <p className={styles.lead}>{lead}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
