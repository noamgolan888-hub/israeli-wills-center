import { getAllArticles, getCategories, getSiteData } from '@/lib/content';
import { breadcrumbSchema, JsonLd, webPageSchema } from '@/lib/schema';
import { PageHero } from '@/components/PageHero';
import { Section } from '@/components/ui/Section';
import { CTASection } from '@/components/CTASection';
import { Picture } from '@/components/ui/Picture';
import { Breadcrumbs, articleStyles as s } from '@/components/article/parts';
import styles from './AboutPage.module.css';

const PRINCIPLES = [
  {
    title: 'מידע לפני מכירה',
    text: 'האתר נבנה כמאגר ידע. אפשר לקרוא, להבין ולהחליט לבד – בלי שאף אחד ילחץ עליכם.',
  },
  {
    title: 'הפגישה מגיעה אליכם',
    text: 'בבית, בבית אבות או בדיור מוגן, ובמקרים מתאימים גם בבית קפה שקט קרוב למקום המגורים.',
  },
  {
    title: 'הפניה למקורות רשמיים',
    text: 'כל נושא מלווה בקישורים לאתרי משרד המשפטים והרשם לענייני ירושה, כדי שתוכלו לאמת בעצמכם.',
  },
  {
    title: 'בלי הבטחות',
    text: 'תוצאה משפטית תלויה בנסיבות. האתר מסביר מה נבדק ומה משפיע, ולא מבטיח תוצאות.',
  },
];

export function AboutPage() {
  const articles = getAllArticles();
  const categories = getCategories();
  const { rulings } = getSiteData();
  const crumbs = [
    { label: 'ראשי', href: '/' },
    { label: 'אודות', href: '/אודות/' },
  ];

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({
            title: 'אודות',
            description: 'המרכז הישראלי לצוואות – מאגר ידע בעברית על צוואות, ירושה והתנגדויות.',
            path: '/אודות/',
          }),
          breadcrumbSchema(crumbs),
        ]}
      />

      <PageHero
        eyebrow="אודות"
        title="המרכז הישראלי לצוואות"
        lead="צוואה עושים פעם אחת. כדאי לעשות אותה נכון."
        image="family-generations"
      />

      <div className="container">
        <Breadcrumbs crumbs={crumbs} />
      </div>

      <Section>
        <div className={styles.intro}>
          <div className={`prose ${styles.introText}`}>
            <p>
              המרכז הישראלי לצוואות הוא מאגר ידע בעברית בנושא צוואות, ירושה וסכסוכי ירושה.
              האתר מרכז כרגע {articles.length} מאמרים ב-{categories.length} קטגוריות – מהשאלות
              הבסיסיות ביותר על עריכת צוואה ועד סוגיות מורכבות של התנגדות, כשירות ותכנון
              למשפחות בפרק ב.
            </p>
            <p>
              המטרה פשוטה: שאדם שמחפש תשובה יקבל אותה בשפה ברורה, עם הפניה למקור הרשמי,
              ובלי שיצטרך לפענח ז&apos;רגון משפטי. מי שירצה ליווי אישי – יוכל לפנות. מי שירצה
              רק להבין – יוכל לקרוא ולסגור את הדף.
            </p>
            <p>
              מסר שירות מרכזי: אין צורך להגיע למשרד. ניתן לקיים את הפגישה עם עורך הדין במקום
              שנוח לכם – בבית, בבית אבות או בדיור מוגן, ובמקרים מתאימים גם בבית קפה שקט קרוב
              למקום מגוריכם.
            </p>
          </div>
          <div className={styles.introMedia}>
            <Picture id="home-consultation" sizes="(min-width: 64rem) 420px, 100vw" />
          </div>
        </div>
      </Section>

      <Section tone="sand" eyebrow="איך אנחנו עובדים" title="ארבעה עקרונות">
        <div className={styles.principles}>
          {PRINCIPLES.map((p) => (
            <div key={p.title} className={styles.principle}>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {rulings.length > 0 && (
        <Section eyebrow="רקע משפטי" title="פסיקה מרכזית שמוזכרת באתר">
          <div className={s.shared} style={{ maxInlineSize: '75ch' }}>
            <ul className={s.bullets}>
              {rulings.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <span className={s.sharedNote}>
              אזכור הפסיקה נועד להסביר מושגים בלבד. יישום ההלכה תלוי בנסיבות המקרה.
            </span>
          </div>
        </Section>
      )}

      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="יש שאלה שלא מצאתם עליה תשובה באתר? כתבו לנו."
        source="about"
        secondary={{ label: 'לכל המידע על צוואות', href: '/מרכז-הידע/' }}
      />
    </>
  );
}
