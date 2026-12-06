import { ContactForm } from '@/components/ContactForm';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { Breadcrumbs } from '@/components/article/parts';
import { WhatsAppButton, CallButton, EmailButton, PhoneLink } from '@/components/ContactActions';
import { breadcrumbSchema, JsonLd, webPageSchema } from '@/lib/schema';
import { EMAIL_DISABLED_NOTE, SITE_CONFIG, mailtoUrl } from '@/lib/siteConfig';
import styles from './ContactPage.module.css';

const MEETING_PLACES = [
  { title: 'בבית שלכם', text: 'הפגישה מתקיימת בסלון, בקצב שלכם, עם בני המשפחה שתבחרו לשתף.' },
  { title: 'בבית אבות או בדיור מוגן', text: 'מגיעים אליכם למוסד, בתיאום מראש ובשעה שנוחה לכם.' },
  { title: 'בבית קפה קרוב אליכם', text: 'במקרים מתאימים, מקום שקט ונגיש סמוך למקום המגורים.' },
];

export function ContactPage() {
  const crumbs = [
    { label: 'ראשי', href: '/' },
    { label: 'צור קשר', href: '/צור-קשר/' },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            title: 'צור קשר',
            description: 'יצירת קשר עם המרכז הישראלי לצוואות בוואטסאפ, בטלפון או בטופס פנייה.',
            path: '/צור-קשר/',
          }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero
        eyebrow="צור קשר"
        title="נשמח לשמוע מכם"
        lead="ייעוץ ראשוני בוואטסאפ ללא עלות. הפגישה עצמה מתקיימת במקום שנוח לכם."
        image="home-consultation"
      />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <Section>
        <div className={styles.layout}>
          <div>
            <h2 className={styles.formTitle}>טופס פנייה</h2>
            <p className={styles.formLead}>
              מלאו את הפרטים ונחזור אליכם בדרך שתעדיפו. השדות המסומנים בכוכבית הם שדות חובה.
            </p>
            <ContactForm />
          </div>

          <aside className={styles.aside}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>דרכי התקשרות</h2>
              <ul className={styles.details}>
                <li>
                  <span>וואטסאפ</span>
                  <PhoneLink className={styles.value} source="contact-page" />
                </li>
                <li>
                  <span>טלפון</span>
                  <PhoneLink className={styles.value} source="contact-page" />
                </li>
                <li>
                  <span>אימייל</span>
                  {SITE_CONFIG.email ? (
                    <a href={mailtoUrl() ?? undefined} className={styles.value} dir="ltr">
                      {SITE_CONFIG.email}
                    </a>
                  ) : (
                    <span className={styles.soon}>{EMAIL_DISABLED_NOTE}</span>
                  )}
                </li>
              </ul>
              <div className={styles.actions}>
                <WhatsAppButton tone="gold" block source="contact-page" />
                <CallButton block source="contact-page" />
                <EmailButton block source="contact-page" />
              </div>
            </div>

            <div className={styles.card}>
              <h2 className={styles.cardTitle}>אין צורך להגיע למשרד</h2>
              <ul className={styles.places}>
                {MEETING_PLACES.map((p) => (
                  <li key={p.title}>
                    <strong>{p.title}</strong>
                    <span>{p.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
