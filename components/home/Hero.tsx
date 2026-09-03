import Link from 'next/link';
import { Picture } from '@/components/ui/Picture';
import { Seal } from '@/components/Seal';
import { ButtonLink } from '@/components/ui/Button';
import { WhatsAppButton } from '@/components/ContactActions';
import styles from './Hero.module.css';

const PROMISES = [
  'פגישה בבית',
  'פגישה בבית אבות או בדיור מוגן',
  'אפשרות לפגישה בבית קפה קרוב למקום מגוריכם',
  'מידע וליווי אישי',
];

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7" />
  </svg>
);

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.media} aria-hidden="true">
        <Picture id="hero-family" alt="" sizes="100vw" priority />
      </div>

      <div className="container">
        <div className={styles.inner}>
          <span className={styles.eyebrow}>ליווי מקצועי בתחום הצוואות</span>

          <h1 className={styles.title}>
            המרכז הישראלי <span className={styles.titleAccent}>לצוואות</span>
          </h1>

          <p className={styles.subtitle}>
            צוואה עושים פעם אחת. כדאי לעשות אותה נכון.
          </p>

          <p className={styles.text}>
            מידע מקיף, ליווי מקצועי ופתרונות לעריכת צוואה – במקום שנוח לכם.
          </p>

          <Link href="/notarial-will/" className={styles.notarial}>
            <Seal className={styles.notarialSeal} />
            <span className={styles.notarialText}>
              <span className={styles.notarialLead}>עריכת צוואה בפני נוטריון</span>
              <span className={styles.notarialTitle}>למדריך המלא על צוואה נוטריונית</span>
            </span>
            <span className={styles.notarialArrow} aria-hidden="true">←</span>
          </Link>

          <div className={styles.actions}>
            <WhatsAppButton tone="gold" size="lg" source="hero" />
            <ButtonLink href="/מרכז-הידע/" tone="ghostLight" size="lg">
              לכל המידע על צוואות
            </ButtonLink>
          </div>

          <ul className={styles.checks}>
            {PROMISES.map((p) => (
              <li key={p}>
                <Check />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
