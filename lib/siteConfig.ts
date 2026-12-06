/**
 * Single place to change contact details, branding and analytics wiring.
 * Nothing else in the codebase should hard-code a phone number or address.
 */

export const SITE_CONFIG = {
  siteName: 'המרכז הישראלי לצוואות',
  tagline: 'צוואה עושים פעם אחת. כדאי לעשות אותה נכון.',
  taglineAlt: 'תכנון נכון היום. שקט למשפחה מחר.',
  description:
    'מידע מקיף, ליווי מקצועי ופתרונות לעריכת צוואה – במקום שנוח לכם. פגישה בבית, בבית אבות או בדיור מוגן.',

  /** Production origin. Update once before the first deploy. */
  url: 'https://www.wills-center.co.il',
  locale: 'he_IL',
  lang: 'he',
  dir: 'rtl' as const,

  /** Display form, used in every visible label. */
  phone: '055-2625128',
  /** Dial form for tel: links. */
  phoneDial: '0552625128',
  /** International form for wa.me links. */
  whatsapp: '972552625128',

  /**
   * Public mailbox. Every email button on the site uses it, and contact-form
   * submissions are delivered to it. Set to null to switch email CTAs off.
   */
  email: 'israelnotaryexpress@gmail.com' as string | null,

  /** Analytics ids. Leave null until the real properties exist. */
  analytics: {
    ga4MeasurementId: null as string | null,
    gtmContainerId: null as string | null,
    googleSiteVerification: null as string | null,
  },

  /**
   * Contact form delivery. Until a provider is configured the form tells the
   * visitor the channel is not live yet instead of pretending to send.
   * See lib/formAdapter.ts.
   */
  form: {
    // Delivers to SITE_CONFIG.email through Resend once RESEND_API_KEY is set
    // in Vercel. Until then the form still says honestly that it is not live.
    provider: 'resend' as 'resend' | 'webhook' | null,
  },
} as const;

export const WHATSAPP_LABEL = 'ייעוץ בוואטסאפ חינם';
export const CALL_LABEL = 'חייגו עכשיו';
export const EMAIL_LABEL = 'פנייה באימייל';
export const EMAIL_DISABLED_NOTE = 'שירות הפנייה באימייל יופעל בקרוב';

export const DEFAULT_WHATSAPP_MESSAGE =
  'שלום, הגעתי דרך אתר המרכז הישראלי לצוואות. אשמח לקבל מידע בנושא צוואה.';

/** Builds a wa.me link with a correctly encoded prefilled message. */
export function whatsappUrl(message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function telUrl(): string {
  return `tel:${SITE_CONFIG.phoneDial}`;
}

export function mailtoUrl(subject?: string): string | null {
  if (!SITE_CONFIG.email) return null;
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : '';
  return `mailto:${SITE_CONFIG.email}${query}`;
}

export const isEmailEnabled = (): boolean => Boolean(SITE_CONFIG.email);

/**
 * Page-aware WhatsApp copy. Falls back to the generic message so a new page
 * never ships with an empty or mismatched prefill.
 */
export function whatsappMessageFor(context?: { title?: string; cluster?: string }): string {
  if (!context?.title) return DEFAULT_WHATSAPP_MESSAGE;
  switch (context.cluster) {
    case 'notarial':
      return `שלום, קראתי באתר על ${context.title} ואשמח לקבל פרטים על עריכת צוואה נוטריונית.`;
    case 'objections':
      return `שלום, קראתי באתר על ${context.title} ואשמח להתייעץ בנושא התנגדות לצוואה.`;
    case 'blended':
      return `שלום, הגעתי דרך המאמר בנושא ${context.title} ואשמח לקבל מידע על תכנון צוואה בפרק ב.`;
    default:
      return `שלום, הגעתי דרך המאמר בנושא ${context.title} ואשמח לקבל מידע נוסף.`;
  }
}
