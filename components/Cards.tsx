import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Article } from '@/lib/content';
import { metaDescription } from '@/lib/content';
import { requireImage } from '@/lib/images';
import styles from './Cards.module.css';

export function CardGrid({ cols = 3, onDark, children }: { cols?: 2 | 3 | 4; onDark?: boolean; children: ReactNode }) {
  return (
    <div className={`${styles.grid} ${onDark ? styles.onDark : ''}`} data-cols={cols}>
      {children}
    </div>
  );
}

interface ServiceCardProps {
  title: string;
  text: string;
  href: string;
  icon?: ReactNode;
  /** Exactly one card per grid should be featured, following the reference. */
  featured?: boolean;
  cta?: string;
}

export function ServiceCard({ title, text, href, icon, featured, cta = 'קראו עוד' }: ServiceCardProps) {
  return (
    <Link href={href} className={styles.service} data-featured={featured ? 'true' : 'false'}>
      {icon && <span className={styles.serviceIcon}>{icon}</span>}
      <h3 className={styles.serviceTitle}>{title}</h3>
      <p className={styles.serviceText}>{text}</p>
      <span className={styles.serviceMore}>{cta} ←</span>
    </Link>
  );
}

const CLUSTER_LABEL: Record<Article['cluster'], string> = {
  anchor: 'מדריך',
  longtail: 'שאלה ותשובה',
  objections: 'התנגדות לצוואה',
  blended: 'פרק ב',
  notarial: 'צוואה נוטריונית',
};

interface ArticleCardProps {
  article: Article;
  /** Image id. Omit for the text-only long-tail cards. */
  image?: string | null;
}

export function ArticleCard({ article, image }: ArticleCardProps) {
  const asset = image ? requireImage(image) : null;

  return (
    <Link href={article.path} className={styles.article} data-plain={asset ? 'false' : 'true'}>
      {asset && (
        <div className={styles.articleMedia}>
          <img
            src={`/images/${asset.id}-400.jpg`}
            alt=""
            width={asset.width}
            height={asset.height}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <div className={styles.articleBody}>
        <span className={styles.articleKicker}>{CLUSTER_LABEL[article.cluster]}</span>
        <h3 className={styles.articleTitle}>{article.title}</h3>
        <p className={styles.articleText}>{metaDescription(article)}</p>
      </div>
    </Link>
  );
}
