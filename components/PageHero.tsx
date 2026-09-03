import { requireImage } from '@/lib/images';
import { Picture } from '@/components/ui/Picture';
import styles from './PageHero.module.css';

interface PageHeroProps {
  title: string;
  lead?: string;
  eyebrow?: string;
  /** Image id, or null for a plain dark band. */
  image?: string | null;
}

export function PageHero({ title, lead, eyebrow, image }: PageHeroProps) {
  // requireImage throws at build time on an unknown id, so a mistyped image
  // fails the build instead of silently rendering a plain band.
  const asset = image ? requireImage(image) : null;

  return (
    <section className={styles.hero} data-plain={asset ? 'false' : 'true'}>
      {asset && (
        <div className={styles.media} aria-hidden="true">
          <Picture id={asset.id} alt="" sizes="100vw" priority />
        </div>
      )}
      <div className="container">
        <div className={styles.inner}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <h1 className={styles.title}>{title}</h1>
          {lead && <p className={styles.lead}>{lead}</p>}
        </div>
      </div>
    </section>
  );
}
