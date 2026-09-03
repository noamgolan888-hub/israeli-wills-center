import { WhatsAppButton, CallButton } from '@/components/ContactActions';
import { ButtonLink } from '@/components/ui/Button';
import styles from './CTASection.module.css';

interface CTASectionProps {
  title: string;
  text?: string;
  /** Prefilled WhatsApp message for this page. */
  message?: string;
  source: string;
  /** Optional third action, e.g. through to a guide. */
  secondary?: { label: string; href: string };
  tone?: 'dark' | 'gold';
}

/** Full-width closing call to action, matching the reference's dark band. */
export function CTASection({ title, text, message, source, secondary, tone = 'dark' }: CTASectionProps) {
  return (
    <section className={styles.wrap} data-tone={tone}>
      <div className="container">
        <div className={styles.inner}>
          <div className={styles.copy}>
            <h2 className={styles.title}>{title}</h2>
            {text && <p className={styles.text}>{text}</p>}
            <p className={styles.note}>
              אין צורך להגיע למשרד. ניתן לקיים את הפגישה עם עורך הדין במקום שנוח לכם – בבית,
              בבית אבות או בדיור מוגן, ובמקרים מתאימים גם בבית קפה שקט קרוב למקום מגוריכם.
            </p>
          </div>
          <div className={styles.actions}>
            <WhatsAppButton tone="gold" size="lg" message={message} source={source} />
            <CallButton tone={tone === 'dark' ? 'ghostLight' : 'outline'} size="lg" source={source} />
            {secondary && (
              <ButtonLink href={secondary.href} tone={tone === 'dark' ? 'ghostLight' : 'outline'} size="lg">
                {secondary.label}
              </ButtonLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
