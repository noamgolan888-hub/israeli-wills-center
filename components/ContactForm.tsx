'use client';

import { useState, type FormEvent } from 'react';
import { track } from '@/lib/analytics';
import { validate, type ContactSubmission } from '@/lib/formAdapter';
import { SITE_CONFIG, whatsappUrl } from '@/lib/siteConfig';
import { buttonClass } from '@/components/ui/Button';
import { WhatsAppButton, CallButton } from '@/components/ContactActions';
import styles from './ContactForm.module.css';

const FIELD_LABEL: Record<string, string> = {
  name: 'שם מלא',
  phone: 'טלפון',
  email: 'אימייל',
  subject: 'נושא הפנייה',
  message: 'הודעה',
  consent: 'הסכמה למדיניות הפרטיות',
};

type Status = 'idle' | 'submitting' | 'sent' | 'not_configured' | 'error';

export function ContactForm() {
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [started, setStarted] = useState(false);

  const onFirstInput = () => {
    if (started) return;
    setStarted(true);
    track('form_start');
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const submission: ContactSubmission = {
      name: String(data.get('name') ?? ''),
      phone: String(data.get('phone') ?? ''),
      email: String(data.get('email') ?? ''),
      subject: String(data.get('subject') ?? ''),
      region: String(data.get('region') ?? ''),
      preferredChannel: (data.get('preferredChannel') as ContactSubmission['preferredChannel']) ?? 'phone',
      message: String(data.get('message') ?? ''),
      consent: data.get('consent') === 'on',
    };

    const found = validate(submission);
    setErrors(found);
    if (found.length) return;

    setStatus('submitting');
    track('form_submit');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(submission),
      });
      const body = (await res.json()) as { status: Status };
      setStatus(body.status === 'sent' ? 'sent' : body.status === 'not_configured' ? 'not_configured' : 'error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className={styles.result} role="status">
        <h2 className={styles.resultTitle}>הפנייה נשלחה</h2>
        <p>קיבלנו את הפרטים ונחזור אליכם בהקדם.</p>
        <WhatsAppButton source="contact-success" />
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} onInput={onFirstInput} noValidate>
      {errors.length > 0 && (
        <div className={styles.errorBox} role="alert">
          <strong>יש להשלים את השדות הבאים:</strong>
          <ul>
            {errors.map((e) => (
              <li key={e}>{FIELD_LABEL[e] ?? e}</li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="name">שם מלא <span aria-hidden="true">*</span></label>
          <input id="name" name="name" type="text" autoComplete="name" required
            aria-invalid={errors.includes('name')} />
        </div>
        <div className={styles.field}>
          <label htmlFor="phone">טלפון <span aria-hidden="true">*</span></label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required
            placeholder="050-0000000" aria-invalid={errors.includes('phone')} />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="email">אימייל</label>
          <input id="email" name="email" type="email" autoComplete="email"
            aria-invalid={errors.includes('email')} />
        </div>
        <div className={styles.field}>
          <label htmlFor="region">אזור מגורים</label>
          <input id="region" name="region" type="text" placeholder="לדוגמה: מרכז, שרון, ירושלים" />
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="subject">נושא הפנייה <span aria-hidden="true">*</span></label>
        <select id="subject" name="subject" required defaultValue="" aria-invalid={errors.includes('subject')}>
          <option value="" disabled>בחרו נושא</option>
          <option>עריכת צוואה</option>
          <option>צוואה הדדית</option>
          <option>צוואה עד הבית</option>
          <option>הפקדת צוואה</option>
          <option>צו קיום צוואה</option>
          <option>התנגדות לצוואה</option>
          <option>תכנון לפרק ב</option>
          <option>נושא אחר</option>
        </select>
      </div>

      <fieldset className={styles.fieldset}>
        <legend>דרך מועדפת לחזרה</legend>
        <div className={styles.radios}>
          {([
            ['phone', 'טלפון'],
            ['whatsapp', 'וואטסאפ'],
            ['email', 'אימייל'],
          ] as const).map(([value, label]) => (
            <label key={value} className={styles.radio}>
              <input type="radio" name="preferredChannel" value={value} defaultChecked={value === 'phone'} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.field}>
        <label htmlFor="message">הודעה <span aria-hidden="true">*</span></label>
        <textarea id="message" name="message" rows={5} required
          placeholder="ספרו בקצרה מה המצב ומה תרצו לבדוק."
          aria-invalid={errors.includes('message')} />
      </div>

      <label className={styles.consent}>
        <input type="checkbox" name="consent" aria-invalid={errors.includes('consent')} />
        <span>
          קראתי ואני מסכים/ה ל<a href="/מדיניות-פרטיות/">מדיניות הפרטיות</a>. הפנייה אינה יוצרת
          יחסי עורך דין–לקוח.
        </span>
      </label>

      {status === 'not_configured' && (
        <div className={styles.noticeBox} role="alert">
          <strong>ערוץ הפנייה בטופס עדיין לא פעיל.</strong>
          <p>
            טרם חוברה כתובת אימייל לאתר, ולכן הטופס אינו שולח את הפרטים ואיננו רוצים להציג לכם
            אישור שגוי. הדרך המהירה ליצור קשר כרגע היא וואטסאפ או שיחה.
          </p>
          <div className={styles.noticeActions}>
            <WhatsAppButton
              tone="gold"
              source="contact-form-fallback"
              message="שלום, ניסיתי לשלוח פנייה דרך טופס האתר ואשמח לקבל מידע בנושא צוואה."
            />
            <CallButton source="contact-form-fallback" />
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className={styles.errorBox} role="alert">
          <strong>אירעה תקלה בשליחה.</strong>
          <p>
            אפשר לנסות שוב, או לפנות ישירות ב<a href={whatsappUrl()}>וואטסאפ</a> או בטלפון{' '}
            <a href={`tel:${SITE_CONFIG.phoneDial}`} dir="ltr">{SITE_CONFIG.phone}</a>.
          </p>
        </div>
      )}

      <button type="submit" className={buttonClass({ tone: 'gold', size: 'lg' })} disabled={status === 'submitting'}>
        {status === 'submitting' ? 'שולח…' : 'שליחת פנייה'}
      </button>
    </form>
  );
}
