import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllArticles, getArticleByPath, getCategories } from '@/lib/content';
import { imageForArticle } from '@/lib/imageMapping';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { Hero } from '@/components/home/Hero';
import { Seal } from '@/components/Seal';
import { Picture } from '@/components/ui/Picture';
import { Section } from '@/components/ui/Section';
import { ArticleCard, CardGrid, ServiceCard } from '@/components/Cards';
import { CTASection } from '@/components/CTASection';
import { ButtonLink } from '@/components/ui/Button';
import { WhatsAppButton } from '@/components/ContactActions';
import { FaqList, articleStyles } from '@/components/article/parts';
import { faqSchema, JsonLd } from '@/lib/schema';
import styles from '@/components/home/Home.module.css';

export const metadata: Metadata = {
  title: `${SITE_CONFIG.siteName} | ${SITE_CONFIG.tagline}`,
  description: SITE_CONFIG.description,
  alternates: { canonical: '/' },
};

const TRUST = [
  { title: 'פגישה במקום שנוח לכם', text: 'בבית, בבית אבות או בדיור מוגן', icon: 'home' },
  { title: 'ייעוץ בוואטסאפ חינם', text: 'מענה ראשוני ללא עלות', icon: 'chat' },
  { title: 'מידע מבוסס מקורות רשמיים', text: 'הפניה לאתרי משרד המשפטים', icon: 'shield' },
  { title: 'ליווי אישי לכל אורך הדרך', text: 'מהשאלה הראשונה ועד החתימה', icon: 'people' },
];

const ICONS: Record<string, React.ReactNode> = {
  home: <path d="M3 10.5 12 4l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5ZM9 21v-6h6v6" />,
  chat: <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-4-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4Z" />,
  shield: <path d="M12 3 5 6v6c0 4.4 3 8.2 7 9 4-.8 7-4.6 7-9V6l-7-3ZM9 12l2 2 4-4" />,
  people: <path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm13 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />,
};

const SERVICES = [
  { title: 'צוואה נוטריונית', text: 'צוואה בפני נוטריון – מסלול של צוואה בפני רשות, בהליך מקצועי ומתועד.', href: '/notarial-will/', featured: true },
  { title: 'עריכת צוואה', text: 'מיפוי המשפחה והרכוש, בחירת יורשים וניסוח ברור שמצמצם מחלוקות.', href: '/איך-עושים-צוואה-בישראל/' },
  { title: 'צוואה הדדית', text: 'הגנה על בן הזוג שנותר בחיים לצד תכנית הורשה לילדים.', href: '/צוואה-הדדית/' },
  { title: 'צוואה עד הבית', text: 'הפגישה מגיעה אליכם – בבית, בבית אבות או בדיור מוגן.', href: '/צוואה-עד-הבית/' },
  { title: 'צו קיום צוואה', text: 'מה עושים אחרי הפטירה וכיצד מוציאים את הצוואה לפועל.', href: '/צו-קיום-צוואה/' },
  { title: 'התנגדות לצוואה', text: 'עילות, מועדים וראיות – ומה באמת נבדק בבית המשפט.', href: '/התנגדות-לצוואה/' },
];

// Notarial wills are the service the site is built to sell, so the cluster gets
// its own section high on the page rather than a card among many.
const NOTARIAL_POINTS = [
  'מסלול של צוואה בפני רשות, ללא צורך בשני עדי צוואה',
  'הליך מקצועי ומתועד, שבו הנוטריון בוחן כשירות, הבנה ורצון חופשי',
  'פרטיות – אין צורך לערב חברים, שכנים או בני משפחה במעמד החתימה',
  'אפשרות לקיים את הפגישה בבית, בבית אבות או בדיור מוגן',
  'אפשרות לשקול הפקדה של הצוואה אצל הרשם לענייני ירושה',
];

const TOPICS = [
  { title: 'כשירות לערוך צוואה', text: 'מה נבדק כשעולה שאלה על מצבו של המצווה.', href: '/כשירות-לערוך-צוואה/' },
  { title: 'השפעה בלתי הוגנת', text: 'ההבדל בין השפעה לגיטימית לבין השפעה שפוסלת צוואה.', href: '/השפעה-בלתי-הוגנת-בצוואה/' },
  { title: 'צוואה בפרק ב', text: 'איך מגנים גם על בן הזוג וגם על הילדים מהקשר הקודם.', href: '/צוואה-בפרק-ב/' },
  { title: 'צוואה ודירה', text: 'הנכס המרכזי ברוב הצוואות, והמקום שבו נוצרות רוב המחלוקות.', href: '/צוואה-ודירה/' },
  { title: 'צוואה לידועים בציבור', text: 'מעמד עובדתי שמחייב תכנון מוקדם וברור.', href: '/צוואה-לידועים-בציבור/' },
  { title: 'צוואה ונכסים דיגיטליים', text: 'חשבונות, ארנקים ומידע מקוון שלא נעלמים אחרי הפטירה.', href: '/צוואה-ונכסים-דיגיטליים/' },
];

const PLACES = [
  { title: 'בבית שלכם', text: 'הפגישה מתקיימת בסלון, בקצב שלכם, עם בני המשפחה שתבחרו לשתף.', image: 'home-consultation' },
  { title: 'בבית אבות או בדיור מוגן', text: 'מגיעים אליכם למוסד, בתיאום מראש ובשעה שנוחה לכם ולצוות.', image: 'lawyer-senior-woman' },
  { title: 'בבית קפה קרוב אליכם', text: 'במקרים מתאימים, מקום שקט ונגיש סמוך למקום המגורים.', image: 'meeting-at-cafe' },
];

export default function HomePage() {
  const articles = getAllArticles();
  const categories = getCategories();

  // The homepage FAQ is the anchor guide's FAQ, shown here once.
  const anchor = getArticleByPath('/איך-עושים-צוואה-בישראל/');
  const faq = anchor?.faq ?? [];

  const recommended = articles.filter((a) => a.cluster === 'anchor').slice(0, 4);
  const blended = articles.filter((a) => a.cluster === 'blended').slice(0, 3);
  const capacity = articles.filter((a) => a.category === 'capacity').slice(0, 3);
  const afterDeath = articles.filter((a) => a.category === 'after-death').slice(0, 3);
  // Skip the pillar itself; the button above already links to it.
  const notarial = articles.filter((a) => a.cluster === 'notarial' && a.parent).slice(0, 8);

  return (
    <>
      {faq.length > 0 && <JsonLd data={[faqSchema(faq)]} />}

      <Hero />

      {/* Advantages strip */}
      <div className={styles.trustBar}>
        <div className="container">
          <div className={styles.trustGrid}>
            {TRUST.map((item) => (
              <div key={item.title} className={styles.trustItem}>
                <svg className={styles.trustIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONS[item.icon]}
                </svg>
                <span className={styles.trustText}>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Notarial wills — the core service, placed high on the page */}
      <Section tone="sand" id="notarial" className={styles.notarialSection}>
        <div className={styles.split}>
          <div className={styles.splitMedia}>
            <Picture id="notary-stamp" sizes="(min-width: 62rem) 540px, 100vw" />
          </div>
          <div className={styles.splitBody}>
            <span className={styles.notarialMark}>
              <Seal tone="onLight" />
              <span className="eyebrow">צוואה נוטריונית</span>
            </span>
            <h2 className={styles.splitTitle}>עריכת צוואה בפני נוטריון</h2>
            <p className={styles.splitText}>
              צוואה נוטריונית היא מסלול של &quot;צוואה בפני רשות&quot;: במקום לבסס את הצוואה על שני
              עדים, המצווה מביא את רצונו בפני נוטריון, והפעולה נעשית בהליך מקצועי ומתועד.
            </p>
            <ul className={styles.bullets}>
              {NOTARIAL_POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className={styles.splitNote}>
              חשוב לדעת: צוואה נוטריונית אינה חסינה מפני התנגדות ואינה מבטיחה מראש שתתקבל
              בכל מחלוקת. היתרון הוא במסלול ובהליך המתועד, לא בהבטחת תוצאה.
            </p>
            <div className={styles.splitActions}>
              <ButtonLink href="/notarial-will/" tone="gold" size="lg">
                למדריך המלא על צוואה נוטריונית
              </ButtonLink>
              <WhatsAppButton
                source="home-notarial"
                message="שלום, אשמח לקבל פרטים על עריכת צוואה נוטריונית."
              />
            </div>
          </div>
        </div>

        <div className={styles.notarialLinks}>
          {notarial.map((a) => (
            <Link key={a.path} href={a.path}>
              {a.title}
            </Link>
          ))}
        </div>
      </Section>

      {/* Why a will matters */}
      <Section>
        <div className={styles.split}>
          <div className={styles.stack}>
            <div className={styles.stackMain}>
              <Picture id="signing-will" sizes="(min-width: 62rem) 520px, 100vw" />
            </div>
            <div className={styles.stackInset}>
              <Picture id="will-document" sizes="(min-width: 62rem) 270px, 50vw" />
            </div>
            <div className={styles.statCard}>
              <span className={styles.statNumber}>{articles.length}</span>
              <span className={styles.statLabel}>מאמרים באתר</span>
            </div>
          </div>

          <div className={styles.splitBody}>
            <span className="eyebrow">למה בכלל צריך צוואה?</span>
            <h2 className={styles.splitTitle}>כדי שההחלטות יהיו שלכם, ולא של ברירת המחדל</h2>
            <p className={styles.splitText}>
              בלי צוואה, חלוקת הרכוש נקבעת לפי כללי הירושה על פי דין – גם אם התוצאה רחוקה ממה
              שהתכוונתם. צוואה היא תכנון של מצב עתידי שבו כבר לא תוכלו להסביר למה התכוונתם,
              ולכן ניסוח ברור ותהליך חתימה נקי חשובים לא פחות מהחלוקה עצמה.
            </p>
            <ul className={styles.bullets}>
              <li>הבהרה מי יורש מה, ומה קורה אם יורש נפטר לפניכם</li>
              <li>הגנה על בן או בת הזוג לצד שמירה על זכויות הילדים</li>
              <li>צמצום עילות למחלוקת ולהתנגדות לאחר הפטירה</li>
              <li>החלטה מודעת לגבי הדירה, החסכונות והנכסים הדיגיטליים</li>
            </ul>
            <div className={styles.splitActions}>
              <ButtonLink href="/איך-עושים-צוואה-בישראל/" tone="gold">
                איך עושים צוואה בישראל
              </ButtonLink>
              <WhatsAppButton source="home-why" />
            </div>
          </div>
        </div>
      </Section>

      {/* Core services */}
      <Section
        tone="sand"
        eyebrow="השירותים המרכזיים"
        title="במה אפשר לעזור לכם"
        lead="שישה נושאים שמרכזים את רוב הפניות שמגיעות אלינו."
      >
        <CardGrid cols={3}>
          {SERVICES.map((s) => (
            <ServiceCard key={s.href} {...s} />
          ))}
        </CardGrid>
      </Section>

      {/* Meeting where it suits the client */}
      <Section
        eyebrow="פגישה במקום שנוח לכם"
        title="אין צורך להגיע למשרד"
        lead="ניתן לקיים את הפגישה עם עורך הדין במקום שנוח לכם – בבית, בבית אבות או בדיור מוגן, ובמקרים מתאימים גם בבית קפה שקט קרוב למקום מגוריכם."
      >
        <div className={styles.places}>
          {PLACES.map((p) => (
            <article key={p.title} className={styles.place}>
              <div className={styles.placeMedia}>
                <Picture id={p.image} sizes="(min-width: 48rem) 380px, 100vw" />
              </div>
              <div className={styles.placeBody}>
                <h3 className={styles.placeTitle}>{p.title}</h3>
                <p className={styles.placeText}>{p.text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className={styles.splitActions} style={{ marginBlockStart: 'var(--s-6)' }}>
          <WhatsAppButton
            tone="gold"
            size="lg"
            source="home-places"
            message="שלום, אשמח לתאם פגישה בנושא צוואה במקום שנוח לי."
          />
          <ButtonLink href="/צוואה-עד-הבית/" tone="outline" size="lg">
            קראו על צוואה עד הבית
          </ButtonLink>
        </div>
      </Section>

      {/* About the centre */}
      <Section tone="sand">
        <div className={styles.split} data-reverse="true">
          <div className={styles.splitMedia}>
            <Picture id="family-generations" sizes="(min-width: 62rem) 540px, 100vw" />
          </div>
          <div className={styles.splitBody}>
            <span className="eyebrow">המרכז הישראלי לצוואות</span>
            <h2 className={styles.splitTitle}>קודם מבינים. אחר כך מחליטים.</h2>
            <p className={styles.splitText}>
              האתר נבנה כמאגר ידע בעברית: {articles.length} מאמרים ב-{categories.length} קטגוריות,
              מהשאלות הבסיסיות ביותר ועד סוגיות של כשירות, התנגדויות ותכנון למשפחות בפרק ב.
              כל נושא מלווה בהפניה למקור רשמי, כדי שתוכלו לאמת בעצמכם.
            </p>
            <p className={styles.splitText}>
              מי שירצה ליווי אישי – יוכל לפנות בוואטסאפ או בטלפון. מי שירצה רק להבין – יוכל
              לקרוא ולסגור את הדף. שתי האפשרויות בסדר גמור.
            </p>
            <div className={styles.splitActions}>
              <ButtonLink href="/אודות/" tone="outline">
                אודות המרכז
              </ButtonLink>
              <ButtonLink href="/מרכז-הידע/" tone="gold">
                למרכז הידע
              </ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      {/* Dark band with six topic cards, as in the reference */}
      <Section
        tone="dark"
        size="lg"
        eyebrow="נושאים מרכזיים"
        title="הסוגיות שחוזרות הכי הרבה"
        lead="שישה תחומים שבהם הפרטים הקטנים קובעים את התוצאה."
        align="center"
      >
        <CardGrid cols={3} onDark>
          {TOPICS.map((t) => (
            <ServiceCard key={t.href} {...t} />
          ))}
        </CardGrid>
      </Section>

      {/* Recommended reading */}
      <Section eyebrow="מאמרים מומלצים" title="מדריכי היסוד">
        <CardGrid cols={4}>
          {recommended.map((a) => (
            <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
          ))}
        </CardGrid>
      </Section>

      {/* Blended families */}
      <Section
        tone="sand"
        eyebrow="פרק ב ומשפחות מורכבות"
        title="כששני צדדים צריכים הגנה"
        lead="ילדים מקשר קודם, דירה שנרכשה לפני הקשר, הסכם ממון וזכות מגורים – כל אלה משנים את התכנון."
      >
        <CardGrid cols={3}>
          {blended.map((a) => (
            <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
          ))}
        </CardGrid>
        <div className={styles.splitActions} style={{ marginBlockStart: 'var(--s-6)' }}>
          <ButtonLink href="/פרק-ב/" tone="gold">
            לכל המאמרים בנושא פרק ב
          </ButtonLink>
        </div>
      </Section>

      {/* Capacity in older age */}
      <Section eyebrow="כשירות וגיל מבוגר" title="כשעולה שאלה על מצבו של המצווה">
        <CardGrid cols={3}>
          {capacity.map((a) => (
            <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
          ))}
        </CardGrid>
      </Section>

      {/* After death */}
      <Section tone="sand" eyebrow="אחרי הפטירה" title="מה עושים עכשיו?">
        <CardGrid cols={3}>
          {afterDeath.map((a) => (
            <ArticleCard key={a.path} article={a} image={imageForArticle(a)} />
          ))}
        </CardGrid>
      </Section>

      {/* FAQ */}
      {faq.length > 0 && (
        <Section eyebrow="שאלות נפוצות" title="לפני שמתחילים">
          <div className={styles.faqGrid}>
            <div className={articleStyles.body}>
              <FaqList items={faq} title="" />
            </div>
            <aside className={styles.faqAside}>
              <h3>לא מצאתם תשובה?</h3>
              <p>
                כתבו לנו בוואטסאפ ונשמח לענות. אם השאלה דורשת בדיקה של מסמכים או נסיבות,
                נאמר לכם את זה מראש.
              </p>
              <WhatsAppButton tone="gold" block source="home-faq" />
              <Link href="/מרכז-הידע/" style={{ color: 'var(--gold)', fontWeight: 700 }}>
                לכל השאלות והתשובות ←
              </Link>
            </aside>
          </div>
        </Section>
      )}

      <CTASection
        title="ייעוץ בוואטסאפ חינם"
        text="ספרו לנו בקצרה מה המצב, ונסביר אילו אפשרויות עומדות בפניכם ומה כדאי לבדוק."
        source="home-footer"
        secondary={{ label: 'צור קשר', href: '/צור-קשר/' }}
      />
    </>
  );
}
